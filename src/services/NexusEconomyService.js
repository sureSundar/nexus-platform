/**
 * NEXUS Economy Service (NES)
 * Handles NXC currency, transactions, and economic interactions
 * 
 * Features:
 * - NXC currency management with real-world exchange rates
 * - Transaction processing for all platform activities
 * - Economic roles and earning mechanisms
 * - Reputation-based economic benefits
 * - Multi-event economic coordination
 */

class NexusEconomyService {
  constructor() {
    this.currency = 'NXC';
    this.storageKeys = {
      wallets: 'nexus_wallets',
      transactions: 'nexus_transactions',
      exchangeRates: 'nexus_exchange_rates',
      economicSettings: 'nexus_economic_settings'
    };
    
    // Initialize default economic settings
    this.initializeEconomySettings();
  }

  /**
   * Initialize economy settings
   */
  initializeEconomySettings() {
    const defaultSettings = {
      exchangeRate: {
        NXC_to_USD: 0.01, // 1 NXC = $0.01 USD
        lastUpdated: new Date().toISOString()
      },
      transactionFees: {
        platform: 0.05, // 5% platform fee
        payment: 0.02,   // 2% payment processing
        withdrawal: 0.03 // 3% withdrawal fee
      },
      economicRules: {
        minTransactionAmount: 1,
        maxTransactionAmount: 10000,
        dailyWithdrawalLimit: 1000,
        reputationMultiplier: {
          bronze: 1.0,
          silver: 1.1,
          gold: 1.2,
          platinum: 1.3,
          diamond: 1.5
        }
      },
      startingBalance: 100, // New users get 100 NXC
      activityRewards: {
        dailyLogin: 5,
        challengeCompletion: 10,
        mentorship: 20,
        qualityReview: 15,
        eventParticipation: 25
      }
    };

    const existingSettings = this.getEconomicSettings();
    if (!existingSettings) {
      localStorage.setItem(this.storageKeys.economicSettings, JSON.stringify(defaultSettings));
    }
  }

  /**
   * Create wallet for new user
   */
  async createWallet(userId, userRole = 'participant') {
    try {
      const wallets = this.getAllWallets();
      
      if (wallets[userId]) {
        throw new Error('Wallet already exists for this user');
      }

      const settings = this.getEconomicSettings();
      const wallet = {
        userId: userId,
        balance: settings.startingBalance,
        frozenBalance: 0, // For pending transactions
        totalEarned: settings.startingBalance,
        totalSpent: 0,
        reputation: {
          level: 'bronze',
          score: 0,
          multiplier: 1.0
        },
        statistics: {
          transactionCount: 0,
          averageTransaction: 0,
          largestEarning: settings.startingBalance,
          monthlyEarnings: 0,
          lifetimeEarnings: settings.startingBalance
        },
        economicRoles: [userRole],
        achievements: [],
        createdAt: new Date().toISOString(),
        lastActivity: new Date().toISOString()
      };

      wallets[userId] = wallet;
      this.saveAllWallets(wallets);

      // Record initial transaction
      await this.recordTransaction({
        fromUserId: 'system',
        toUserId: userId,
        amount: settings.startingBalance,
        type: 'welcome_bonus',
        description: 'Welcome to NEXUS! Starting balance',
        eventId: null,
        challengeId: null
      });

      console.log(`💰 Wallet created for user ${userId} with ${settings.startingBalance} NXC`);
      return wallet;

    } catch (error) {
      console.error('❌ Wallet creation failed:', error);
      throw new Error(`Wallet creation failed: ${error.message}`);
    }
  }

  /**
   * Get user wallet
   */
  getUserWallet(userId) {
    const wallets = this.getAllWallets();
    return wallets[userId] || null;
  }

  /**
   * Process transaction between users
   */
  async processTransaction(transactionData) {
    try {
      const {
        fromUserId,
        toUserId,
        amount,
        type,
        description,
        eventId = null,
        challengeId = null,
        feeType = 'platform'
      } = transactionData;

      // Validate transaction
      if (amount <= 0) {
        throw new Error('Transaction amount must be positive');
      }

      const settings = this.getEconomicSettings();
      if (amount < settings.economicRules.minTransactionAmount) {
        throw new Error(`Minimum transaction amount is ${settings.economicRules.minTransactionAmount} NXC`);
      }

      if (amount > settings.economicRules.maxTransactionAmount) {
        throw new Error(`Maximum transaction amount is ${settings.economicRules.maxTransactionAmount} NXC`);
      }

      // Get wallets
      const wallets = this.getAllWallets();
      const fromWallet = fromUserId !== 'system' ? wallets[fromUserId] : null;
      const toWallet = wallets[toUserId];

      if (!toWallet) {
        throw new Error('Recipient wallet not found');
      }

      if (fromUserId !== 'system' && (!fromWallet || fromWallet.balance < amount)) {
        throw new Error('Insufficient balance');
      }

      // Calculate fees
      const feeRate = settings.transactionFees[feeType] || 0;
      const feeAmount = amount * feeRate;
      const netAmount = amount - feeAmount;

      // Process transaction
      if (fromUserId !== 'system') {
        fromWallet.balance -= amount;
        fromWallet.totalSpent += amount;
        fromWallet.statistics.transactionCount++;
        fromWallet.lastActivity = new Date().toISOString();
      }

      toWallet.balance += netAmount;
      toWallet.totalEarned += netAmount;
      toWallet.statistics.lifetimeEarnings += netAmount;
      toWallet.statistics.transactionCount++;
      toWallet.lastActivity = new Date().toISOString();

      // Update statistics
      if (netAmount > toWallet.statistics.largestEarning) {
        toWallet.statistics.largestEarning = netAmount;
      }

      // Update reputation if applicable
      await this.updateUserReputation(toUserId, type, netAmount);

      // Save wallets
      this.saveAllWallets(wallets);

      // Record transaction
      const transaction = await this.recordTransaction({
        ...transactionData,
        netAmount,
        feeAmount,
        feeType,
        status: 'completed'
      });

      console.log(`💸 Transaction completed: ${amount} NXC from ${fromUserId} to ${toUserId}`);
      return transaction;

    } catch (error) {
      console.error('❌ Transaction failed:', error);
      throw new Error(`Transaction failed: ${error.message}`);
    }
  }

  /**
   * Record transaction in history
   */
  async recordTransaction(transactionData) {
    try {
      const transactions = this.getAllTransactions();
      
      const transaction = {
        id: this.generateTransactionId(),
        ...transactionData,
        timestamp: new Date().toISOString(),
        blockchainHash: this.generateBlockchainHash(transactionData), // Simulated
        status: transactionData.status || 'completed'
      };

      transactions.push(transaction);
      
      // Keep only last 10,000 transactions
      if (transactions.length > 10000) {
        transactions.splice(0, transactions.length - 10000);
      }

      localStorage.setItem(this.storageKeys.transactions, JSON.stringify(transactions));
      return transaction;

    } catch (error) {
      console.error('❌ Failed to record transaction:', error);
      throw error;
    }
  }

  /**
   * Get user transaction history
   */
  getUserTransactions(userId, limit = 100) {
    const allTransactions = this.getAllTransactions();
    return allTransactions
      .filter(tx => tx.fromUserId === userId || tx.toUserId === userId)
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
      .slice(0, limit);
  }

  /**
   * Process challenge-specific economic activities
   */
  async processChallengeEconomy(challengeId, eventId, economicActivity) {
    try {
      const {
        type, // 'entry_fee', 'bounty_distribution', 'mentor_payment', etc.
        participants,
        amount,
        distribution = 'equal'
      } = economicActivity;

      const transactions = [];

      switch (type) {
        case 'entry_fee':
          for (const participantId of participants) {
            const tx = await this.processTransaction({
              fromUserId: participantId,
              toUserId: 'event_pool',
              amount: amount,
              type: 'challenge_entry',
              description: `Entry fee for challenge in event`,
              eventId,
              challengeId
            });
            transactions.push(tx);
          }
          break;

        case 'bounty_distribution':
          // Distribute bounty based on ranking
          const totalAmount = amount;
          const distribution_rates = {
            1: 0.5,  // 1st place gets 50%
            2: 0.3,  // 2nd place gets 30%
            3: 0.2   // 3rd place gets 20%
          };

          participants.forEach(async (participant, index) => {
            const rank = index + 1;
            const rate = distribution_rates[rank] || 0;
            if (rate > 0) {
              const winnerAmount = totalAmount * rate;
              const tx = await this.processTransaction({
                fromUserId: 'event_pool',
                toUserId: participant.userId,
                amount: winnerAmount,
                type: 'challenge_reward',
                description: `${rank === 1 ? '🥇' : rank === 2 ? '🥈' : '🥉'} Challenge winner - Rank ${rank}`,
                eventId,
                challengeId
              });
              transactions.push(tx);
            }
          });
          break;

        case 'mentor_payment':
          for (const payment of participants) {
            const tx = await this.processTransaction({
              fromUserId: payment.fromUserId,
              toUserId: payment.mentorId,
              amount: payment.amount,
              type: 'mentorship',
              description: `Mentorship payment for challenge guidance`,
              eventId,
              challengeId
            });
            transactions.push(tx);
          }
          break;
      }

      return transactions;

    } catch (error) {
      console.error('❌ Challenge economy processing failed:', error);
      throw new Error(`Challenge economy failed: ${error.message}`);
    }
  }

  /**
   * Update user reputation based on economic activity
   */
  async updateUserReputation(userId, activityType, amount) {
    try {
      const wallet = this.getUserWallet(userId);
      if (!wallet) return;

      const settings = this.getEconomicSettings();
      let reputationBonus = 0;

      // Calculate reputation bonus based on activity type
      switch (activityType) {
        case 'challenge_reward':
          reputationBonus = Math.floor(amount / 10); // 1 point per 10 NXC won
          break;
        case 'mentorship':
          reputationBonus = Math.floor(amount / 5); // 1 point per 5 NXC earned from mentoring
          break;
        case 'quality_review':
          reputationBonus = 5; // Fixed bonus for quality reviews
          break;
        case 'event_participation':
          reputationBonus = 10; // Fixed bonus for event participation
          break;
        default:
          reputationBonus = Math.floor(amount / 20); // General earning bonus
      }

      wallet.reputation.score += reputationBonus;

      // Update reputation level
      const newLevel = this.calculateReputationLevel(wallet.reputation.score);
      if (newLevel !== wallet.reputation.level) {
        wallet.reputation.level = newLevel;
        wallet.reputation.multiplier = settings.economicRules.reputationMultiplier[newLevel];
        
        // Award achievement for level up
        wallet.achievements.push({
          type: 'reputation_level',
          level: newLevel,
          achievedAt: new Date().toISOString()
        });

        console.log(`🌟 User ${userId} reached reputation level: ${newLevel}`);
      }

      // Save updated wallet
      const wallets = this.getAllWallets();
      wallets[userId] = wallet;
      this.saveAllWallets(wallets);

    } catch (error) {
      console.error('❌ Reputation update failed:', error);
    }
  }

  /**
   * Calculate reputation level based on score
   */
  calculateReputationLevel(score) {
    if (score >= 10000) return 'diamond';
    if (score >= 5000) return 'platinum';
    if (score >= 2000) return 'gold';
    if (score >= 500) return 'silver';
    return 'bronze';
  }

  /**
   * Get economic analytics for events/challenges
   */
  getEconomicAnalytics(eventId = null, challengeId = null) {
    const transactions = this.getAllTransactions();
    let relevantTransactions = transactions;

    if (eventId) {
      relevantTransactions = transactions.filter(tx => tx.eventId === eventId);
    }
    if (challengeId) {
      relevantTransactions = relevantTransactions.filter(tx => tx.challengeId === challengeId);
    }

    const analytics = {
      totalVolume: relevantTransactions.reduce((sum, tx) => sum + (tx.amount || 0), 0),
      totalTransactions: relevantTransactions.length,
      averageTransaction: relevantTransactions.length > 0 ? 
        relevantTransactions.reduce((sum, tx) => sum + (tx.amount || 0), 0) / relevantTransactions.length : 0,
      totalFees: relevantTransactions.reduce((sum, tx) => sum + (tx.feeAmount || 0), 0),
      transactionTypes: {},
      dailyVolume: {},
      topEarners: {},
      topSpenders: {}
    };

    // Analyze transaction types
    relevantTransactions.forEach(tx => {
      analytics.transactionTypes[tx.type] = (analytics.transactionTypes[tx.type] || 0) + (tx.amount || 0);
      
      const date = new Date(tx.timestamp).toISOString().split('T')[0];
      analytics.dailyVolume[date] = (analytics.dailyVolume[date] || 0) + (tx.amount || 0);
    });

    return analytics;
  }

  /**
   * Update exchange rates (simulated - in real implementation would connect to external API)
   */
  async updateExchangeRates() {
    try {
      const settings = this.getEconomicSettings();
      
      // Simulate market fluctuation (±5% daily change)
      const currentRate = settings.exchangeRate.NXC_to_USD;
      const fluctuation = (Math.random() - 0.5) * 0.1; // ±5%
      const newRate = Math.max(0.005, currentRate * (1 + fluctuation)); // Minimum $0.005
      
      settings.exchangeRate.NXC_to_USD = newRate;
      settings.exchangeRate.lastUpdated = new Date().toISOString();
      
      localStorage.setItem(this.storageKeys.economicSettings, JSON.stringify(settings));
      
      console.log(`💱 Exchange rate updated: 1 NXC = $${newRate.toFixed(4)} USD`);
      return newRate;

    } catch (error) {
      console.error('❌ Exchange rate update failed:', error);
      throw error;
    }
  }

  /**
   * Helper methods
   */
  generateTransactionId() {
    return `tx_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  generateBlockchainHash(data) {
    // Simulate blockchain hash (in real implementation would use actual cryptographic hash)
    const str = JSON.stringify(data) + Date.now();
    return btoa(str).substr(0, 32);
  }

  getAllWallets() {
    try {
      return JSON.parse(localStorage.getItem(this.storageKeys.wallets) || '{}');
    } catch (error) {
      console.error('Failed to load wallets:', error);
      return {};
    }
  }

  saveAllWallets(wallets) {
    localStorage.setItem(this.storageKeys.wallets, JSON.stringify(wallets));
  }

  getAllTransactions() {
    try {
      return JSON.parse(localStorage.getItem(this.storageKeys.transactions) || '[]');
    } catch (error) {
      console.error('Failed to load transactions:', error);
      return [];
    }
  }

  getEconomicSettings() {
    try {
      return JSON.parse(localStorage.getItem(this.storageKeys.economicSettings) || 'null');
    } catch (error) {
      console.error('Failed to load economic settings:', error);
      return null;
    }
  }

  /**
   * Convert NXC to USD
   */
  convertNXCToUSD(nxcAmount) {
    const settings = this.getEconomicSettings();
    return (nxcAmount * settings.exchangeRate.NXC_to_USD).toFixed(2);
  }

  /**
   * Get platform economic statistics
   */
  getPlatformEconomicStats() {
    const wallets = this.getAllWallets();
    const transactions = this.getAllTransactions();
    
    const stats = {
      totalUsers: Object.keys(wallets).length,
      totalNXCInCirculation: Object.values(wallets).reduce((sum, wallet) => sum + wallet.balance, 0),
      totalTransactions: transactions.length,
      totalVolume: transactions.reduce((sum, tx) => sum + (tx.amount || 0), 0),
      totalFeesCollected: transactions.reduce((sum, tx) => sum + (tx.feeAmount || 0), 0),
      averageWalletBalance: Object.keys(wallets).length > 0 ? 
        Object.values(wallets).reduce((sum, wallet) => sum + wallet.balance, 0) / Object.keys(wallets).length : 0,
      reputationDistribution: {
        bronze: 0, silver: 0, gold: 0, platinum: 0, diamond: 0
      }
    };

    // Calculate reputation distribution
    Object.values(wallets).forEach(wallet => {
      stats.reputationDistribution[wallet.reputation.level]++;
    });

    return stats;
  }
}

export default new NexusEconomyService();