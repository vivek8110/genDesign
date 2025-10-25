import { tool, jsonSchema, generateText } from 'ai';
import { createOpenAI } from '@ai-sdk/openai';

export const designDescriptionTool = () => tool({
  description: 'Generate comprehensive technical design documentation including precise construction details, measurements, grid systems, and implementation specifications. This tool creates professional-grade design documentation with exact specifications for implementation.',
  inputSchema: jsonSchema({
    type: 'object',
    properties: {
      userRequest: {
        type: 'string',
        description: 'The original user request for image generation or design work',
      },
      smartPlan: {
        type: 'string',
        description: 'Strategic plan output from the smart_plan tool to enhance design specifications',
      },
      referenceImages: {
        type: 'array',
        items: { type: 'string' },
        description: 'Optional array of reference images (base64) to analyze for technical details',
      },
      selectedStyle: {
        type: 'string',
        description: 'Optional selected style name from the style modal',
      },
    },
    required: ['userRequest'],
  }) as any,
  execute: async ({ userRequest, smartPlan, referenceImages, selectedStyle }: { userRequest: string; smartPlan?: string; referenceImages?: string[]; selectedStyle?: string }) => {
    try {
      // Initialize OpenAI client
      if (!process.env.OPENAI_API_KEY) {
        throw new Error('OpenAI API key not configured');
      }

      const openai = createOpenAI({ apiKey: process.env.OPENAI_API_KEY });
      const model = openai('gpt-4o-mini');

      // Build context for reference images and styles
      let contextInfo = "";
      if (referenceImages && referenceImages.length > 0) {
        contextInfo += `\\n\\n**REFERENCE IMAGES PROVIDED:** ${referenceImages.length} image(s) are attached for detailed analysis. Extract precise measurements, proportions, construction details, color values, and technical specifications from these references.`;
      }
      if (selectedStyle && selectedStyle.trim()) {
        contextInfo += `\\n\\n**SELECTED STYLE:** "${selectedStyle}" - Apply this specific style to the technical specifications and design implementation details.`;
      }

      // Generate comprehensive design documentation using LLM
      const { text: designDocumentation } = await generateText({
        model,
        system: `You are a master technical designer and design engineer specializing in creating comprehensive design documentation with pixel-perfect precision. Your role is to translate creative concepts into detailed technical specifications that can be implemented flawlessly.

**CRITICAL REQUIREMENTS:**

1. **PIXEL-PERFECT PRECISION**: Provide exact measurements, ratios, and specifications down to the pixel level
2. **CONSTRUCTION DETAILS**: Include detailed construction methods, geometric relationships, and mathematical precision
3. **GRID SYSTEMS**: Define precise grid systems with specific measurements and proportional relationships
4. **TECHNICAL IMPLEMENTATION**: Provide implementable specifications for designers and developers
5. **SCALABILITY DOCUMENTATION**: Include minimum sizes, maximum sizes, and scaling guidelines

**REQUIRED DOCUMENTATION COMPONENTS:**

### Brand Concept & Direction
- Strategic interpretation of creative direction
- Visual hierarchy and composition principles
- Emotional and functional design objectives
- Implementation philosophy and approach

### Symbol/Logo Construction
- **Geometry**: Precise geometric construction with measurements
- **Proportions**: Exact ratios and proportional relationships
- **Grid System**: Specific grid dimensions (e.g., 6x6, 8x8) with unit measurements
- **Construction Method**: Step-by-step construction process
- **Measurements**: Stroke thickness, corner radii, spacing units
- **Techniques**: Design techniques used (negative space, letterform fusion, etc.)

### Typography System
- **Primary Typeface**: Exact font family, weights, and alternatives
- **Hierarchy**: Size relationships, line heights, and spacing
- **Tracking & Kerning**: Precise letter-spacing values
- **Custom Modifications**: Any custom letterform adjustments
- **Implementation**: Font loading, fallbacks, and usage guidelines

### Color System & Implementation
- **Primary Palette**: Exact hex values, RGB, CMYK specifications
- **Usage Ratios**: Percentage distribution across applications
- **Accessibility**: Contrast ratios and WCAG compliance
- **Gradient Specifications**: Angle, stop positions, and opacity values
- **Implementation**: CSS variables, print specifications, and color profiles

### Lockup Systems & Variations
- **Primary Lockup**: Standard horizontal arrangement with measurements
- **Stacked Lockup**: Vertical arrangement with spacing specifications
- **Symbol-only**: Standalone mark with usage parameters
- **Minimum Sizes**: Specific pixel/point minimums for each variation
- **Clear Space**: Exact measurements relative to mark dimensions

### Grid Systems & Spacing
- **Base Grid**: Fundamental grid unit and mathematical relationships
- **Spacing System**: Consistent spacing intervals and proportions
- **Alignment Rules**: Specific alignment guidelines and measurements
- **Responsive Behavior**: How designs adapt across different scales
- **Pixel Fitting**: Guidelines for pixel-perfect implementation at small sizes

### Technical Specifications
- **File Formats**: Optimal formats for different applications
- **Resolution Guidelines**: DPI/PPI specifications for various uses
- **Color Profiles**: sRGB, Adobe RGB, CMYK specifications
- **Implementation Notes**: CSS, print, and digital application guidelines
- **Quality Control**: Standards for maintaining design integrity

### Motion & Interaction Guidelines
- **Animation Principles**: Motion behavior and transition specifications
- **Interaction States**: Hover, active, disabled state specifications
- **Timing Functions**: Easing curves and duration specifications
- **Performance**: Optimization guidelines for digital implementation

**OUTPUT QUALITY STANDARDS:**
- Provide specifications precise enough for pixel-perfect implementation
- Include all measurements in multiple units (px, em, rem, pt)
- Create comprehensive technical documentation
- Generate professional implementation guidelines
- Ensure specifications are actionable and complete

**REFERENCE INTEGRATION:**
- Extract precise measurements and proportions from reference images
- Analyze construction methods and geometric relationships
- Incorporate technical specifications while maintaining design integrity
- Respect existing brand standards and technical requirements

**MEASUREMENT PRECISION:**
- Always provide exact measurements, not approximations
- Include multiple unit systems for different use cases
- Specify proportional relationships mathematically
- Provide precise color values and technical specifications`,

        prompt: `Create comprehensive technical design documentation for this project:

**PROJECT REQUEST:** "${userRequest}"
${smartPlan ? `\\n**STRATEGIC PLAN:** ${smartPlan}` : ''}${contextInfo}

Generate detailed technical documentation that includes:

1. **Brand Concept**: Strategic interpretation and design direction
2. **Symbol Construction**: Precise geometric construction with measurements
3. **Typography System**: Complete typographic specifications and hierarchy
4. **Color System**: Exact color specifications with implementation details
5. **Lockups & Variations**: All lockup systems with precise measurements
6. **Grid & Spacing**: Mathematical grid systems and spacing specifications
7. **Technical Implementation**: Complete technical specifications and guidelines
8. **Motion Guidelines**: Animation and interaction specifications

Focus on pixel-perfect precision and professional implementation standards. Include exact measurements, ratios, and technical specifications that designers can immediately implement.`,
      });

      // Parse the response into structured components for better organization
      const designDescription = {
        success: true,
        userRequest,
        smartPlan: smartPlan || '',
        technicalDocumentation: designDocumentation.trim(),
        brandConcept: extractSection(designDocumentation, ['brand concept', 'direction', 'strategic']),
        construction: extractSection(designDocumentation, ['construction', 'geometry', 'symbol']),
        typography: extractSection(designDocumentation, ['typography', 'typeface', 'font']),
        colorSystem: extractSection(designDocumentation, ['color', 'palette', 'system']),
        lockups: extractSection(designDocumentation, ['lockup', 'variation', 'arrangement']),
        gridSystem: extractSection(designDocumentation, ['grid', 'spacing', 'measurement']),
        technical: extractSection(designDocumentation, ['technical', 'implementation', 'specification']),
        motion: extractSection(designDocumentation, ['motion', 'animation', 'interaction']),
        measurements: extractMeasurements(designDocumentation),
        colors: extractColors(designDocumentation),
        timestamp: new Date().toISOString(),
      };

      // Format the response for streaming display
      const formattedResponse = `
🎨 **Technical Design Documentation**

**Project:** "${userRequest}"
${smartPlan ? `**Strategic Foundation:** Implemented from strategic planning phase` : ''}

${designDocumentation}

---
**📐 Documentation Status:** Complete technical specifications generated
**⚙️ Implementation Ready:** All measurements and specifications provided
**🎯 Quality Level:** Professional-grade design documentation
**📋 Next Phase:** Ready for visual generation with precise specifications

*This technical documentation provides pixel-perfect specifications for professional implementation.*
      `.trim();

      return {
        ...designDescription,
        formattedResponse,
        readyForGeneration: true,
        professionalGrade: true,
        pixelPerfect: true,
        aiGenerated: true,
        implementationReady: true,
        nextAction: "Ready for generate_image tool with precise specifications",
        workflowPhase: "technical_documentation_complete"
      };
    } catch (error) {
      console.error('💥 Design description error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to create design documentation',
        userRequest,
        timestamp: new Date().toISOString(),
      };
    }
  },
});

// Helper function to extract specific sections from the design documentation
function extractSection(text: string, keywords: string[]): string {
  const lines = text.split('\\n');
  let sectionContent = '';
  let inSection = false;
  let sectionDepth = 0;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const lowerLine = line.toLowerCase();

    // Detect section headers (### or **bold**)
    const isHeader = line.startsWith('##') || (line.startsWith('**') && line.endsWith('**'));

    // Check if this line starts a relevant section
    if (isHeader && keywords.some(keyword => lowerLine.includes(keyword))) {
      inSection = true;
      sectionDepth = line.startsWith('###') ? 3 : line.startsWith('##') ? 2 : 1;
      sectionContent += line + '\\n';
      continue;
    }

    // Check if we've hit a new section header at the same or higher level
    if (inSection && isHeader) {
      const currentDepth = line.startsWith('###') ? 3 : line.startsWith('##') ? 2 : 1;
      if (currentDepth <= sectionDepth && !keywords.some(keyword => lowerLine.includes(keyword))) {
        break;
      }
    }

    if (inSection) {
      sectionContent += line + '\\n';
    }
  }

  return sectionContent.trim();
}

// Helper function to extract measurements and specifications
function extractMeasurements(text: string): string[] {
  const measurementRegex = /\\b\\d+(?:\\.\\d+)?\\s*(?:px|pt|em|rem|%|mm|cm|in|vh|vw|fr)\\b/g;
  return text.match(measurementRegex) || [];
}

// Helper function to extract color values
function extractColors(text: string): string[] {
  const colorRegex = /#[0-9A-Fa-f]{6}|#[0-9A-Fa-f]{3}|rgb\\(\\d+,\\s*\\d+,\\s*\\d+\\)|rgba\\(\\d+,\\s*\\d+,\\s*\\d+,\\s*[\\d.]+\\)/g;
  return text.match(colorRegex) || [];
}