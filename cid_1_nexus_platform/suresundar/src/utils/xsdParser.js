/**
 * XSD Parser - Universal XSD Schema to React Component Generator
 * Parses any XSD schema and extracts structure for dynamic UI generation
 */

import { DOMParser } from 'xmldom';

export class XSDParser {
  constructor() {
    this.namespaces = new Map();
    this.complexTypes = new Map();
    this.simpleTypes = new Map();
    this.elements = new Map();
    this.enumerations = new Map();
  }

  /**
   * Parse XSD schema from XML string
   * @param {string} xsdContent - XSD schema as XML string
   * @returns {Object} Parsed schema structure
   */
  parseSchema(xsdContent) {
    const parser = new DOMParser();
    const doc = parser.parseFromString(xsdContent, 'text/xml');
    const schema = doc.documentElement;

    // Extract namespaces
    this.extractNamespaces(schema);
    
    // Parse schema elements
    this.parseComplexTypes(schema);
    this.parseSimpleTypes(schema);
    this.parseElements(schema);

    // Find root element
    const rootElement = this.findRootElement(schema);
    
    // Debug logging
    console.log('XSD Parser Debug:');
    console.log('- Complex Types found:', Array.from(this.complexTypes.keys()));
    console.log('- Simple Types found:', Array.from(this.simpleTypes.keys()));
    console.log('- Root Element:', rootElement);
    
    const structure = this.buildStructure(rootElement);
    console.log('- Built Structure:', structure);
    
    return {
      rootElement,
      structure,
      metadata: this.extractMetadata(schema),
      namespaces: Object.fromEntries(this.namespaces),
      validation: this.extractValidationRules()
    };
  }

  /**
   * Extract XML namespaces from schema
   */
  extractNamespaces(schema) {
    const attributes = schema.attributes;
    for (let i = 0; i < attributes.length; i++) {
      const attr = attributes[i];
      if (attr.name.startsWith('xmlns:')) {
        const prefix = attr.name.substring(6);
        this.namespaces.set(prefix, attr.value);
      } else if (attr.name === 'xmlns') {
        this.namespaces.set('default', attr.value);
      }
    }
  }

  /**
   * Parse complex types from schema
   */
  parseComplexTypes(schema) {
    const complexTypes = schema.getElementsByTagName('xs:complexType');
    
    for (let i = 0; i < complexTypes.length; i++) {
      const complexType = complexTypes[i];
      const name = complexType.getAttribute('name');
      
      if (name) {
        this.complexTypes.set(name, {
          name,
          elements: this.parseSequenceElements(complexType),
          attributes: this.parseAttributes(complexType),
          documentation: this.getDocumentation(complexType)
        });
      }
    }
  }

  /**
   * Parse simple types and enumerations
   */
  parseSimpleTypes(schema) {
    const simpleTypes = schema.getElementsByTagName('xs:simpleType');
    
    for (let i = 0; i < simpleTypes.length; i++) {
      const simpleType = simpleTypes[i];
      const name = simpleType.getAttribute('name');
      
      if (name) {
        const restriction = simpleType.getElementsByTagName('xs:restriction')[0];
        const enumValues = this.parseEnumeration(restriction);
        
        this.simpleTypes.set(name, {
          name,
          baseType: restriction?.getAttribute('base') || 'xs:string',
          enumeration: enumValues,
          documentation: this.getDocumentation(simpleType)
        });

        if (enumValues.length > 0) {
          this.enumerations.set(name, enumValues);
        }
      }
    }
  }

  /**
   * Parse root elements
   */
  parseElements(schema) {
    const elements = schema.getElementsByTagName('xs:element');
    
    for (let i = 0; i < elements.length; i++) {
      const element = elements[i];
      const name = element.getAttribute('name');
      const type = element.getAttribute('type');
      
      if (name && element.parentNode === schema) { // Root level elements only
        // Check if element has inline complex type
        const inlineComplexType = element.getElementsByTagName('xs:complexType')[0];
        
        if (inlineComplexType) {
          // Parse inline complex type
          const inlineTypeName = `${name}_InlineType`;
          this.complexTypes.set(inlineTypeName, {
            name: inlineTypeName,
            elements: this.parseSequenceElements(inlineComplexType),
            attributes: this.parseAttributes(inlineComplexType),
            documentation: this.getDocumentation(element)
          });
          
          this.elements.set(name, {
            name,
            type: inlineTypeName,
            minOccurs: element.getAttribute('minOccurs') || '1',
            maxOccurs: element.getAttribute('maxOccurs') || '1',
            documentation: this.getDocumentation(element),
            isInlineType: true
          });
        } else {
          this.elements.set(name, {
            name,
            type: this.stripNamespace(type),
            minOccurs: element.getAttribute('minOccurs') || '1',
            maxOccurs: element.getAttribute('maxOccurs') || '1',
            documentation: this.getDocumentation(element)
          });
        }
      }
    }
  }

  /**
   * Parse sequence elements within complex types
   */
  parseSequenceElements(complexType) {
    const elements = [];
    const sequences = complexType.getElementsByTagName('xs:sequence');
    
    for (let i = 0; i < sequences.length; i++) {
      const sequence = sequences[i];
      const sequenceElements = sequence.getElementsByTagName('xs:element');
      
      for (let j = 0; j < sequenceElements.length; j++) {
        const element = sequenceElements[j];
        const name = element.getAttribute('name');
        const type = element.getAttribute('type');
        
        // Check if this element has an inline complex type
        const inlineComplexType = element.getElementsByTagName('xs:complexType')[0];
        
        if (inlineComplexType) {
          // Create inline type for nested element
          const inlineTypeName = `${name}_InlineType`;
          this.complexTypes.set(inlineTypeName, {
            name: inlineTypeName,
            elements: this.parseSequenceElements(inlineComplexType),
            attributes: this.parseAttributes(inlineComplexType),
            documentation: this.getDocumentation(element)
          });
          
          elements.push({
            name,
            type: inlineTypeName,
            minOccurs: element.getAttribute('minOccurs') || '1',
            maxOccurs: element.getAttribute('maxOccurs') || '1',
            documentation: this.getDocumentation(element),
            required: (element.getAttribute('minOccurs') || '1') !== '0',
            isInlineType: true
          });
        } else {
          elements.push({
            name,
            type: this.stripNamespace(type),
            minOccurs: element.getAttribute('minOccurs') || '1',
            maxOccurs: element.getAttribute('maxOccurs') || '1',
            documentation: this.getDocumentation(element),
            required: (element.getAttribute('minOccurs') || '1') !== '0'
          });
        }
      }
    }
    
    return elements;
  }

  /**
   * Parse attributes
   */
  parseAttributes(complexType) {
    const attributes = [];
    const attributeElements = complexType.getElementsByTagName('xs:attribute');
    
    for (let i = 0; i < attributeElements.length; i++) {
      const attr = attributeElements[i];
      attributes.push({
        name: attr.getAttribute('name'),
        type: this.stripNamespace(attr.getAttribute('type')),
        use: attr.getAttribute('use') || 'optional',
        documentation: this.getDocumentation(attr)
      });
    }
    
    return attributes;
  }

  /**
   * Parse enumeration values
   */
  parseEnumeration(restriction) {
    if (!restriction) return [];
    
    const enumValues = [];
    const enumerations = restriction.getElementsByTagName('xs:enumeration');
    
    for (let i = 0; i < enumerations.length; i++) {
      const enumValue = enumerations[i].getAttribute('value');
      enumValues.push({
        value: enumValue,
        label: this.formatEnumLabel(enumValue),
        documentation: this.getDocumentation(enumerations[i])
      });
    }
    
    return enumValues;
  }

  /**
   * Extract documentation/annotation
   */
  getDocumentation(element) {
    const annotations = element.getElementsByTagName('xs:annotation');
    if (annotations.length === 0) return '';
    
    const documentation = annotations[0].getElementsByTagName('xs:documentation');
    if (documentation.length === 0) return '';
    
    return documentation[0].textContent?.trim() || '';
  }

  /**
   * Find root element of schema
   */
  findRootElement(schema) {
    // Look for elements that are not referenced as types
    const rootElements = [];
    
    for (const [name, element] of this.elements) {
      rootElements.push(element);
    }
    
    // Return first root element or create default
    return rootElements[0] || { name: 'root', type: 'unknown' };
  }

  /**
   * Build hierarchical structure for UI generation
   */
  buildStructure(rootElement) {
    return this.buildElementStructure(rootElement);
  }

  /**
   * Build structure for a specific element
   */
  buildElementStructure(element) {
    const type = element.type;
    const complexType = this.complexTypes.get(type);
    const simpleType = this.simpleTypes.get(type);
    
    if (complexType) {
      return {
        ...element,
        elementType: 'complex',
        children: complexType.elements.map(child => this.buildElementStructure(child)),
        attributes: complexType.attributes,
        uiComponent: this.determineUIComponent(complexType),
        validation: this.buildValidationRules(element, complexType)
      };
    } else if (simpleType) {
      return {
        ...element,
        elementType: 'simple',
        enumeration: simpleType.enumeration,
        baseType: simpleType.baseType,
        uiComponent: this.determineUIComponent(simpleType),
        validation: this.buildValidationRules(element, simpleType)
      };
    } else {
      // Check if it's a namespaced type (e.g., nexus:ProjectMetadata)
      const strippedType = this.stripNamespace(type);
      const namespacedComplexType = this.complexTypes.get(strippedType);
      const namespacedSimpleType = this.simpleTypes.get(strippedType);
      
      if (namespacedComplexType) {
        return {
          ...element,
          elementType: 'complex',
          children: namespacedComplexType.elements.map(child => this.buildElementStructure(child)),
          attributes: namespacedComplexType.attributes,
          uiComponent: this.determineUIComponent(namespacedComplexType),
          validation: this.buildValidationRules(element, namespacedComplexType)
        };
      } else if (namespacedSimpleType) {
        return {
          ...element,
          elementType: 'simple',
          enumeration: namespacedSimpleType.enumeration,
          baseType: namespacedSimpleType.baseType,
          uiComponent: this.determineUIComponent(namespacedSimpleType),
          validation: this.buildValidationRules(element, namespacedSimpleType)
        };
      } else {
        // Built-in XML Schema types
        return {
          ...element,
          elementType: 'primitive',
          baseType: type,
          uiComponent: this.determineUIComponentForPrimitive(type),
          validation: this.buildValidationRules(element)
        };
      }
    }
  }

  /**
   * Determine appropriate UI component for element
   */
  determineUIComponent(typeInfo) {
    if (typeInfo.enumeration && typeInfo.enumeration.length > 0) {
      return typeInfo.enumeration.length <= 5 ? 'radio' : 'select';
    }
    
    if (typeInfo.elements && typeInfo.elements.length > 0) {
      return 'fieldset';
    }
    
    return 'input';
  }

  /**
   * Determine UI component for primitive types
   */
  determineUIComponentForPrimitive(type) {
    const typeMap = {
      'xs:string': 'input',
      'xs:int': 'number',
      'xs:integer': 'number',
      'xs:decimal': 'number',
      'xs:float': 'number',
      'xs:double': 'number',
      'xs:boolean': 'checkbox',
      'xs:date': 'date',
      'xs:dateTime': 'datetime-local',
      'xs:time': 'time',
      'xs:duration': 'text',
      'xs:anyURI': 'url',
      'xs:base64Binary': 'file'
    };
    
    return typeMap[type] || 'input';
  }

  /**
   * Build validation rules from XSD constraints
   */
  buildValidationRules(element, typeInfo = null) {
    const rules = {};
    
    // Required validation
    if (element.required || element.minOccurs !== '0') {
      rules.required = true;
    }
    
    // Type-specific validation
    if (typeInfo?.baseType) {
      switch (typeInfo.baseType) {
        case 'xs:int':
        case 'xs:integer':
          rules.type = 'integer';
          break;
        case 'xs:decimal':
        case 'xs:float':
        case 'xs:double':
          rules.type = 'number';
          break;
        case 'xs:anyURI':
          rules.type = 'url';
          break;
        case 'xs:date':
          rules.type = 'date';
          break;
      }
    }
    
    // Enumeration validation
    if (typeInfo?.enumeration && typeInfo.enumeration.length > 0) {
      rules.enum = typeInfo.enumeration.map(e => e.value);
    }
    
    return rules;
  }

  /**
   * Extract metadata from schema
   */
  extractMetadata(schema) {
    return {
      targetNamespace: schema.getAttribute('targetNamespace'),
      version: schema.getAttribute('version'),
      elementFormDefault: schema.getAttribute('elementFormDefault'),
      documentation: this.getDocumentation(schema)
    };
  }

  /**
   * Extract all validation rules
   */
  extractValidationRules() {
    const rules = {};
    
    // Add complex type validation rules
    for (const [name, complexType] of this.complexTypes) {
      rules[name] = {
        type: 'object',
        properties: {},
        required: []
      };
      
      complexType.elements.forEach(element => {
        rules[name].properties[element.name] = this.buildValidationRules(element);
        if (element.required) {
          rules[name].required.push(element.name);
        }
      });
    }
    
    return rules;
  }

  /**
   * Utility methods
   */
  stripNamespace(typeName) {
    if (!typeName) return '';
    const colonIndex = typeName.indexOf(':');
    return colonIndex >= 0 ? typeName.substring(colonIndex + 1) : typeName;
  }

  formatEnumLabel(value) {
    return value
      .split('_')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  }
}

export default XSDParser;
