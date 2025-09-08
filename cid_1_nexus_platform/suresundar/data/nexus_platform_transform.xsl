<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0" 
                xmlns:xsl="http://www.w3.org/1999/XSL/Transform"
                xmlns:nexus="http://nexus.platform/universal"
                exclude-result-prefixes="nexus">

  <xsl:output method="text" encoding="UTF-8" indent="yes"/>
  
  <!-- Root template -->
  <xsl:template match="/nexus:NexusProject">
    <xsl:text>{</xsl:text>
    <xsl:text>"projectId": "</xsl:text><xsl:value-of select="@id"/><xsl:text>",</xsl:text>
    <xsl:text>"version": "</xsl:text><xsl:value-of select="@version"/><xsl:text>",</xsl:text>
    
    <!-- Project Metadata -->
    <xsl:text>"metadata": {</xsl:text>
    <xsl:text>"title": "</xsl:text><xsl:value-of select="nexus:metadata/nexus:title"/><xsl:text>",</xsl:text>
    <xsl:text>"description": "</xsl:text><xsl:value-of select="nexus:metadata/nexus:description"/><xsl:text>",</xsl:text>
    <xsl:text>"createdBy": "</xsl:text><xsl:value-of select="nexus:metadata/nexus:created_by"/><xsl:text>",</xsl:text>
    <xsl:text>"createdDate": "</xsl:text><xsl:value-of select="nexus:metadata/nexus:created_date"/><xsl:text>",</xsl:text>
    <xsl:text>"lastUpdated": "</xsl:text><xsl:value-of select="nexus:metadata/nexus:last_updated"/><xsl:text>",</xsl:text>
    <xsl:text>"status": "</xsl:text><xsl:value-of select="nexus:metadata/nexus:status"/><xsl:text>",</xsl:text>
    <xsl:text>"tags": [</xsl:text>
    <xsl:for-each select="nexus:metadata/nexus:tags/nexus:tag">
      <xsl:text>"</xsl:text><xsl:value-of select="."/><xsl:text>"</xsl:text>
      <xsl:if test="position() != last()">,</xsl:if>
    </xsl:for-each>
    <xsl:text>]</xsl:text>
    <xsl:text>},</xsl:text>
    
    <!-- Domain Configuration -->
    <xsl:text>"domain": {</xsl:text>
    <xsl:text>"domainType": "</xsl:text><xsl:value-of select="nexus:domain/nexus:domain_type"/><xsl:text>",</xsl:text>
    <xsl:text>"domainName": "</xsl:text><xsl:value-of select="nexus:domain/nexus:domain_name"/><xsl:text>",</xsl:text>
    <xsl:text>"domainDescription": "</xsl:text><xsl:value-of select="nexus:domain/nexus:domain_description"/><xsl:text>",</xsl:text>
    <xsl:text>"impactScale": "</xsl:text><xsl:value-of select="nexus:domain/nexus:impact_scale"/><xsl:text>",</xsl:text>
    <xsl:text>"timeHorizon": "</xsl:text><xsl:value-of select="nexus:domain/nexus:time_horizon"/><xsl:text>",</xsl:text>
    <xsl:text>"complexityLevel": </xsl:text><xsl:value-of select="nexus:domain/nexus:complexity_level"/><xsl:text>,</xsl:text>
    <xsl:text>"urgencyLevel": "</xsl:text><xsl:value-of select="nexus:domain/nexus:urgency_level"/><xsl:text>",</xsl:text>
    <xsl:text>"innovationLevel": "</xsl:text><xsl:value-of select="nexus:domain/nexus:innovation_level"/><xsl:text>",</xsl:text>
    
    <!-- Resource Requirements -->
    <xsl:text>"resourceRequirements": {</xsl:text>
    <xsl:text>"timeInvestment": {</xsl:text>
    <xsl:text>"estimatedDuration": "</xsl:text><xsl:value-of select="nexus:domain/nexus:resource_requirements/nexus:time_investment/nexus:estimated_duration"/><xsl:text>",</xsl:text>
    <xsl:text>"timeCommitment": "</xsl:text><xsl:value-of select="nexus:domain/nexus:resource_requirements/nexus:time_investment/nexus:time_commitment"/><xsl:text>",</xsl:text>
    <xsl:text>"deadline": "</xsl:text><xsl:value-of select="nexus:domain/nexus:resource_requirements/nexus:time_investment/nexus:deadline"/><xsl:text>"</xsl:text>
    <xsl:text>},</xsl:text>
    <xsl:text>"humanResources": {</xsl:text>
    <xsl:text>"teamSize": </xsl:text><xsl:value-of select="nexus:domain/nexus:resource_requirements/nexus:human_resources/nexus:team_size"/><xsl:text>,</xsl:text>
    <xsl:text>"requiredRoles": [</xsl:text>
    <xsl:for-each select="nexus:domain/nexus:resource_requirements/nexus:human_resources/nexus:required_roles/nexus:role">
      <xsl:text>"</xsl:text><xsl:value-of select="."/><xsl:text>"</xsl:text>
      <xsl:if test="position() != last()">,</xsl:if>
    </xsl:for-each>
    <xsl:text>],</xsl:text>
    <xsl:text>"skillRequirements": [</xsl:text>
    <xsl:for-each select="nexus:domain/nexus:resource_requirements/nexus:human_resources/nexus:skill_requirements/nexus:skill">
      <xsl:text>{</xsl:text>
      <xsl:text>"name": "</xsl:text><xsl:value-of select="nexus:name"/><xsl:text>",</xsl:text>
      <xsl:text>"proficiencyLevel": "</xsl:text><xsl:value-of select="nexus:proficiency_level"/><xsl:text>",</xsl:text>
      <xsl:text>"required": </xsl:text><xsl:value-of select="nexus:required"/><xsl:text></xsl:text>
      <xsl:text>}</xsl:text>
      <xsl:if test="position() != last()">,</xsl:if>
    </xsl:for-each>
    <xsl:text>],</xsl:text>
    <xsl:text>"experienceLevel": "</xsl:text><xsl:value-of select="nexus:domain/nexus:resource_requirements/nexus:human_resources/nexus:experience_level"/><xsl:text>"</xsl:text>
    <xsl:text>}</xsl:text>
    <xsl:text>},</xsl:text>
    
    <!-- Success Criteria -->
    <xsl:text>"successCriteria": [</xsl:text>
    <xsl:for-each select="nexus:domain/nexus:success_criteria/nexus:criterion">
      <xsl:text>"</xsl:text><xsl:value-of select="."/><xsl:text>"</xsl:text>
      <xsl:if test="position() != last()">,</xsl:if>
    </xsl:for-each>
    <xsl:text>],</xsl:text>
    
    <!-- AI Configuration -->
    <xsl:text>"aiConfiguration": {</xsl:text>
    <xsl:text>"provider": "</xsl:text><xsl:value-of select="nexus:domain/nexus:ai_configuration/nexus:provider"/><xsl:text>",</xsl:text>
    <xsl:text>"model": "</xsl:text><xsl:value-of select="nexus:domain/nexus:ai_configuration/nexus:model"/><xsl:text>",</xsl:text>
    <xsl:text>"domainExpertise": "</xsl:text><xsl:value-of select="nexus:domain/nexus:ai_configuration/nexus:domain_expertise"/><xsl:text>",</xsl:text>
    <xsl:text>"assessmentStyle": "</xsl:text><xsl:value-of select="nexus:domain/nexus:ai_configuration/nexus:assessment_style"/><xsl:text>"</xsl:text>
    <xsl:text>}</xsl:text>
    <xsl:text>},</xsl:text>
    
    <!-- Collaboration Settings -->
    <xsl:text>"collaboration": {</xsl:text>
    <xsl:text>"mode": "</xsl:text><xsl:value-of select="nexus:collaboration/nexus:mode"/><xsl:text>",</xsl:text>
    <xsl:text>"visibility": "</xsl:text><xsl:value-of select="nexus:collaboration/nexus:visibility"/><xsl:text>",</xsl:text>
    <xsl:text>"sharingRules": [</xsl:text>
    <xsl:for-each select="nexus:collaboration/nexus:sharing_rules/nexus:rule">
      <xsl:text>"</xsl:text><xsl:value-of select="."/><xsl:text>"</xsl:text>
      <xsl:if test="position() != last()">,</xsl:if>
    </xsl:for-each>
    <xsl:text>]</xsl:text>
    <xsl:text>},</xsl:text>
    
    <!-- Gates Array -->
    <xsl:text>"gates": [</xsl:text>
    <xsl:for-each select="nexus:gates/nexus:gate">
      <xsl:call-template name="gate-template"/>
      <xsl:if test="position() != last()">,</xsl:if>
    </xsl:for-each>
    <xsl:text>],</xsl:text>
    
    <!-- Participants -->
    <xsl:text>"participants": [</xsl:text>
    <xsl:for-each select="nexus:participants/nexus:participant">
      <xsl:text>{</xsl:text>
      <xsl:text>"id": "</xsl:text><xsl:value-of select="nexus:id"/><xsl:text>",</xsl:text>
      <xsl:text>"name": "</xsl:text><xsl:value-of select="nexus:name"/><xsl:text>",</xsl:text>
      <xsl:text>"role": "</xsl:text><xsl:value-of select="nexus:role"/><xsl:text>"</xsl:text>
      <xsl:text>}</xsl:text>
      <xsl:if test="position() != last()">,</xsl:if>
    </xsl:for-each>
    <xsl:text>],</xsl:text>
    
    <!-- Knowledge Base -->
    <xsl:text>"knowledgeBase": [</xsl:text>
    <xsl:for-each select="nexus:knowledge_base/nexus:shared_deliverable">
      <xsl:text>{</xsl:text>
      <xsl:text>"title": "</xsl:text><xsl:value-of select="nexus:title"/><xsl:text>",</xsl:text>
      <xsl:text>"content": "</xsl:text><xsl:value-of select="nexus:content"/><xsl:text>",</xsl:text>
      <xsl:text>"rating": </xsl:text><xsl:value-of select="nexus:rating"/><xsl:text></xsl:text>
      <xsl:text>}</xsl:text>
      <xsl:if test="position() != last()">,</xsl:if>
    </xsl:for-each>
    <xsl:text>]</xsl:text>
    
    <xsl:text>}</xsl:text>
  </xsl:template>

  <!-- Template for individual gates -->
  <xsl:template name="gate-template">
    <xsl:text>{</xsl:text>
    <xsl:text>"id": "</xsl:text><xsl:value-of select="@id"/><xsl:text>",</xsl:text>
    <xsl:text>"sequence": </xsl:text><xsl:value-of select="@sequence"/><xsl:text>,</xsl:text>
    
    <!-- Gate Info -->
    <xsl:text>"gateInfo": {</xsl:text>
    <xsl:text>"name": "</xsl:text><xsl:value-of select="nexus:gate_info/nexus:name"/><xsl:text>",</xsl:text>
    <xsl:text>"description": "</xsl:text><xsl:value-of select="nexus:gate_info/nexus:description"/><xsl:text>",</xsl:text>
    <xsl:text>"phase": "</xsl:text><xsl:value-of select="nexus:gate_info/nexus:phase"/><xsl:text>",</xsl:text>
    <xsl:text>"estimatedDuration": "</xsl:text><xsl:value-of select="nexus:gate_info/nexus:estimated_duration"/><xsl:text>",</xsl:text>
    <xsl:text>"difficultyLevel": "</xsl:text><xsl:value-of select="nexus:gate_info/nexus:difficulty_level"/><xsl:text>"</xsl:text>
    <xsl:text>},</xsl:text>
    
    <!-- ETVX Criteria -->
    <xsl:text>"etvxCriteria": {</xsl:text>
    
    <!-- Entry Criteria -->
    <xsl:text>"entryCriteria": [</xsl:text>
    <xsl:for-each select="nexus:etvx_criteria/nexus:entry_criteria/nexus:criterion">
      <xsl:text>"</xsl:text><xsl:value-of select="."/><xsl:text>"</xsl:text>
      <xsl:if test="position() != last()">,</xsl:if>
    </xsl:for-each>
    <xsl:text>],</xsl:text>
    
    <!-- Tasks -->
    <xsl:text>"tasks": [</xsl:text>
    <xsl:for-each select="nexus:etvx_criteria/nexus:tasks/nexus:task">
      <xsl:text>{</xsl:text>
      <xsl:text>"name": "</xsl:text><xsl:value-of select="nexus:name"/><xsl:text>",</xsl:text>
      <xsl:text>"description": "</xsl:text><xsl:value-of select="nexus:description"/><xsl:text>",</xsl:text>
      <xsl:text>"estimatedEffort": "</xsl:text><xsl:value-of select="nexus:estimated_effort"/><xsl:text>"</xsl:text>
      <xsl:text>}</xsl:text>
      <xsl:if test="position() != last()">,</xsl:if>
    </xsl:for-each>
    <xsl:text>],</xsl:text>
    
    <!-- Verification Criteria -->
    <xsl:text>"verificationCriteria": [</xsl:text>
    <xsl:for-each select="nexus:etvx_criteria/nexus:verification_criteria/nexus:criterion">
      <xsl:text>"</xsl:text><xsl:value-of select="."/><xsl:text>"</xsl:text>
      <xsl:if test="position() != last()">,</xsl:if>
    </xsl:for-each>
    <xsl:text>],</xsl:text>
    
    <!-- Exit Criteria -->
    <xsl:text>"exitCriteria": [</xsl:text>
    <xsl:for-each select="nexus:etvx_criteria/nexus:exit_criteria/nexus:criterion">
      <xsl:text>"</xsl:text><xsl:value-of select="."/><xsl:text>"</xsl:text>
      <xsl:if test="position() != last()">,</xsl:if>
    </xsl:for-each>
    <xsl:text>]</xsl:text>
    <xsl:text>},</xsl:text>
    
    <!-- Deliverables -->
    <xsl:text>"deliverables": [</xsl:text>
    <xsl:for-each select="nexus:deliverables/nexus:deliverable">
      <xsl:text>{</xsl:text>
      <xsl:text>"id": "</xsl:text><xsl:value-of select="@id"/><xsl:text>",</xsl:text>
      <xsl:text>"required": </xsl:text><xsl:value-of select="@required"/><xsl:text>,</xsl:text>
      
      <!-- Deliverable Info -->
      <xsl:text>"deliverableInfo": {</xsl:text>
      <xsl:text>"name": "</xsl:text><xsl:value-of select="nexus:deliverable_info/nexus:name"/><xsl:text>",</xsl:text>
      <xsl:text>"label": "</xsl:text><xsl:value-of select="nexus:deliverable_info/nexus:label"/><xsl:text>",</xsl:text>
      <xsl:text>"description": "</xsl:text><xsl:value-of select="nexus:deliverable_info/nexus:description"/><xsl:text>",</xsl:text>
      <xsl:text>"deliverableType": "</xsl:text><xsl:value-of select="nexus:deliverable_info/nexus:deliverable_type"/><xsl:text>",</xsl:text>
      <xsl:text>"estimatedEffort": "</xsl:text><xsl:value-of select="nexus:deliverable_info/nexus:estimated_effort"/><xsl:text>"</xsl:text>
      <xsl:text>},</xsl:text>
      
      <!-- Content Specification -->
      <xsl:if test="nexus:content_specification">
        <xsl:text>"contentSpecification": {</xsl:text>
        <xsl:text>"inputType": "</xsl:text><xsl:value-of select="nexus:content_specification/nexus:input_type"/><xsl:text>",</xsl:text>
        <xsl:text>"formatRequirements": "</xsl:text><xsl:value-of select="nexus:content_specification/nexus:format_requirements"/><xsl:text>"</xsl:text>
        <xsl:if test="nexus:content_specification/nexus:template_reference">
          <xsl:text>,"templateReference": "</xsl:text><xsl:value-of select="nexus:content_specification/nexus:template_reference"/><xsl:text>"</xsl:text>
        </xsl:if>
        <xsl:text>},</xsl:text>
      </xsl:if>
      
      <!-- Assessment Rubric -->
      <xsl:if test="nexus:assessment_rubric">
        <xsl:text>"assessmentRubric": {</xsl:text>
        <xsl:text>"criteria": [</xsl:text>
        <xsl:for-each select="nexus:assessment_rubric/nexus:criterion">
          <xsl:text>{</xsl:text>
          <xsl:text>"name": "</xsl:text><xsl:value-of select="nexus:name"/><xsl:text>",</xsl:text>
          <xsl:text>"description": "</xsl:text><xsl:value-of select="nexus:description"/><xsl:text>",</xsl:text>
          <xsl:text>"weight": </xsl:text><xsl:value-of select="nexus:weight"/><xsl:text></xsl:text>
          <xsl:text>}</xsl:text>
          <xsl:if test="position() != last()">,</xsl:if>
        </xsl:for-each>
        <xsl:text>],</xsl:text>
        <xsl:text>"scoringScale": {</xsl:text>
        <xsl:text>"minScore": </xsl:text><xsl:value-of select="nexus:assessment_rubric/nexus:scoring_scale/nexus:min_score"/><xsl:text>,</xsl:text>
        <xsl:text>"maxScore": </xsl:text><xsl:value-of select="nexus:assessment_rubric/nexus:scoring_scale/nexus:max_score"/><xsl:text>,</xsl:text>
        <xsl:text>"scaleType": "</xsl:text><xsl:value-of select="nexus:assessment_rubric/nexus:scoring_scale/nexus:scale_type"/><xsl:text>"</xsl:text>
        <xsl:text>},</xsl:text>
        <xsl:text>"qualityThreshold": </xsl:text><xsl:value-of select="nexus:assessment_rubric/nexus:quality_threshold"/><xsl:text></xsl:text>
        <xsl:text>},</xsl:text>
      </xsl:if>
      
      <!-- AI Prompts -->
      <xsl:if test="nexus:ai_prompts">
        <xsl:text>"aiPrompts": {</xsl:text>
        <xsl:text>"assessmentPrompt": "</xsl:text><xsl:value-of select="nexus:ai_prompts/nexus:assessment_prompt"/><xsl:text>",</xsl:text>
        <xsl:text>"mentoringPrompt": "</xsl:text><xsl:value-of select="nexus:ai_prompts/nexus:mentoring_prompt"/><xsl:text>",</xsl:text>
        <xsl:text>"validationPrompt": "</xsl:text><xsl:value-of select="nexus:ai_prompts/nexus:validation_prompt"/><xsl:text>",</xsl:text>
        <xsl:text>"domainContext": "</xsl:text><xsl:value-of select="nexus:ai_prompts/nexus:domain_context"/><xsl:text>"</xsl:text>
        <xsl:text>},</xsl:text>
      </xsl:if>
      
      <!-- Submission Data -->
      <xsl:if test="nexus:submission_data">
        <xsl:text>"submissionData": {</xsl:text>
        <xsl:text>"content": "</xsl:text><xsl:value-of select="nexus:submission_data/nexus:content"/><xsl:text>",</xsl:text>
        <xsl:text>"fileReference": "</xsl:text><xsl:value-of select="nexus:submission_data/nexus:file_reference"/><xsl:text>",</xsl:text>
        <xsl:text>"submittedDate": "</xsl:text><xsl:value-of select="nexus:submission_data/nexus:submitted_date"/><xsl:text>",</xsl:text>
        <xsl:text>"score": </xsl:text><xsl:value-of select="nexus:submission_data/nexus:score"/><xsl:text>,</xsl:text>
        <xsl:text>"feedback": "</xsl:text><xsl:value-of select="nexus:submission_data/nexus:feedback"/><xsl:text>"</xsl:text>
        
        <!-- AI Assessment -->
        <xsl:if test="nexus:submission_data/nexus:ai_assessment">
          <xsl:text>,"aiAssessment": {</xsl:text>
          <xsl:text>"overallScore": </xsl:text><xsl:value-of select="nexus:submission_data/nexus:ai_assessment/nexus:overall_score"/><xsl:text>,</xsl:text>
          <xsl:text>"dimensionScores": [</xsl:text>
          <xsl:for-each select="nexus:submission_data/nexus:ai_assessment/nexus:dimension_scores/nexus:dimension">
            <xsl:text>{</xsl:text>
            <xsl:text>"name": "</xsl:text><xsl:value-of select="nexus:name"/><xsl:text>",</xsl:text>
            <xsl:text>"score": </xsl:text><xsl:value-of select="nexus:score"/><xsl:text>,</xsl:text>
            <xsl:text>"weight": </xsl:text><xsl:value-of select="nexus:weight"/><xsl:text>,</xsl:text>
            <xsl:text>"feedback": "</xsl:text><xsl:value-of select="nexus:feedback"/><xsl:text>"</xsl:text>
            <xsl:text>}</xsl:text>
            <xsl:if test="position() != last()">,</xsl:if>
          </xsl:for-each>
          <xsl:text>],</xsl:text>
          <xsl:text>"strengths": [</xsl:text>
          <xsl:for-each select="nexus:submission_data/nexus:ai_assessment/nexus:strengths/nexus:item">
            <xsl:text>"</xsl:text><xsl:value-of select="."/><xsl:text>"</xsl:text>
            <xsl:if test="position() != last()">,</xsl:if>
          </xsl:for-each>
          <xsl:text>],</xsl:text>
          <xsl:text>"improvements": [</xsl:text>
          <xsl:for-each select="nexus:submission_data/nexus:ai_assessment/nexus:improvements/nexus:item">
            <xsl:text>"</xsl:text><xsl:value-of select="."/><xsl:text>"</xsl:text>
            <xsl:if test="position() != last()">,</xsl:if>
          </xsl:for-each>
          <xsl:text>],</xsl:text>
          <xsl:text>"recommendations": [</xsl:text>
          <xsl:for-each select="nexus:submission_data/nexus:ai_assessment/nexus:recommendations/nexus:item">
            <xsl:text>"</xsl:text><xsl:value-of select="."/><xsl:text>"</xsl:text>
            <xsl:if test="position() != last()">,</xsl:if>
          </xsl:for-each>
          <xsl:text>],</xsl:text>
          <xsl:text>"confidenceLevel": </xsl:text><xsl:value-of select="nexus:submission_data/nexus:ai_assessment/nexus:confidence_level"/><xsl:text>,</xsl:text>
          <xsl:text>"assessmentTimestamp": "</xsl:text><xsl:value-of select="nexus:submission_data/nexus:ai_assessment/nexus:assessment_timestamp"/><xsl:text>",</xsl:text>
          <xsl:text>"modelVersion": "</xsl:text><xsl:value-of select="nexus:submission_data/nexus:ai_assessment/nexus:model_version"/><xsl:text>"</xsl:text>
          <xsl:text>}</xsl:text>
        </xsl:if>
        <xsl:text>}</xsl:text>
      </xsl:if>
      
      <xsl:text>}</xsl:text>
      <xsl:if test="position() != last()">,</xsl:if>
    </xsl:for-each>
    <xsl:text>],</xsl:text>
    
    <!-- Validation Rules -->
    <xsl:text>"validationRules": [</xsl:text>
    <xsl:for-each select="nexus:validation_rules/nexus:rule">
      <xsl:text>"</xsl:text><xsl:value-of select="."/><xsl:text>"</xsl:text>
      <xsl:if test="position() != last()">,</xsl:if>
    </xsl:for-each>
    <xsl:text>],</xsl:text>
    
    <!-- AI Assessment -->
    <xsl:text>"aiAssessment": {</xsl:text>
    <xsl:text>"enabled": </xsl:text><xsl:value-of select="nexus:ai_assessment/nexus:enabled"/><xsl:text>,</xsl:text>
    <xsl:text>"threshold": </xsl:text><xsl:value-of select="nexus:ai_assessment/nexus:threshold"/><xsl:text></xsl:text>
    <xsl:text>}</xsl:text>
    
    <xsl:text>}</xsl:text>
  </xsl:template>

</xsl:stylesheet>