import { tool, jsonSchema, generateText } from 'ai';
import { createOpenAI } from '@ai-sdk/openai';

export const smartPlanTool = () => tool({
  description: 'Generate comprehensive strategic plans for creative projects including brand identity, visual systems, technical specifications, and implementation guidelines. This tool creates professional-grade strategic documents with detailed specifications, measurements, and creative direction.',
  inputSchema: jsonSchema({
    type: 'object',
    properties: {
      userRequest: {
        type: 'string',
        description: 'The original user request for image generation or creative work',
      },
      referenceImages: {
        type: 'array',
        items: { type: 'string' },
        description: 'Optional array of reference images (base64) to analyze for style inspiration',
      },
      selectedStyle: {
        type: 'string',
        description: 'Optional selected style name from the style modal',
      },
      projectType: {
        type: 'string',
        description: 'Type of creative project (branding, logo, product design, etc.)',
      },
    },
    required: ['userRequest'],
  }) as any,
  execute: async ({ userRequest, referenceImages, selectedStyle, projectType }: { userRequest: string; referenceImages?: string[]; selectedStyle?: string; projectType?: string }) => {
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
        contextInfo += `\\n\\n**REFERENCE IMAGES PROVIDED:** ${referenceImages.length} image(s) are attached for analysis. Extract visual elements, color schemes, typography, composition styles, logos, brand elements, and design patterns from these references.`;
      }
      if (selectedStyle && selectedStyle.trim()) {
        contextInfo += `\\n\\n**SELECTED STYLE:** "${selectedStyle}" - Incorporate this specific style into the strategic direction and creative planning.`;
      }

      // Generate comprehensive strategic plan using LLM
      const { text: strategicPlan } = await generateText({
        model,
        system: `You are a world-class creative strategist and brand designer specializing in comprehensive strategic planning for visual identity projects. Your task is to create detailed, professional-grade strategic documents that provide complete creative direction.

**CRITICAL REQUIREMENTS:**

1. **COMPREHENSIVE STRATEGY**: Generate complete strategic documents with detailed specifications, not just basic plans
2. **TECHNICAL PRECISION**: Include exact measurements, ratios, color codes, typography specifications, and grid systems
3. **PROFESSIONAL DEPTH**: Match the depth and detail of high-end design agencies and brand consultancies
4. **IMPLEMENTATION FOCUS**: Provide actionable guidelines that designers can immediately implement
5. **BRAND ARCHITECTURE**: Develop complete brand systems with extensions and usage guidelines

**REQUIRED STRATEGIC COMPONENTS:**

### Brand Concept & Direction
- Clear conceptual theme with creative rationale
- Strategic positioning and brand personality
- Core message and emotional connection
- Visual metaphors and symbolic elements

### Design System Architecture
- Primary visual elements and their meanings
- Symbol/logo construction with geometric specifications
- Color system with hex codes and usage ratios
- Typography hierarchy with specific fonts and weights
- Grid systems and spacing specifications

### Technical Specifications
- Exact measurements and proportions (use grid systems)
- Minimum sizes and scalability guidelines
- Construction details with corner radii, stroke weights
- Pixel-perfect specifications for digital implementation
- Print specifications for physical applications

### Usage Guidelines
- Multiple lockup variations (horizontal, stacked, symbol-only)
- Clear space requirements with specific measurements
- Color variations and background applications
- Motion guidelines and animation principles
- Pattern systems and brand extensions

### Implementation Strategy
- Rollout phases and priority applications
- Format specifications across different mediums
- Quality control standards and approval processes
- Brand consistency enforcement guidelines

**OUTPUT QUALITY STANDARDS:**
- Write as if creating documentation for a Fortune 500 rebrand
- Include specific measurements, not vague descriptions
- Provide actionable technical details
- Create comprehensive brand architecture
- Generate professional implementation guidelines

**STYLE APPROACH:**
- Default to modern, clean, professional aesthetics unless specified otherwise
- Incorporate reference image elements with precision
- Apply selected styles intelligently and consistently
- Balance creativity with practical implementation
- Consider scalability and versatility

**REFERENCE INTEGRATION:**
- Analyze reference images for color palettes, typography, composition styles
- Extract logos, brand elements, and design patterns with precision
- Integrate visual elements while maintaining creative originality
- Respect brand guidelines from reference materials`,
        prompt: `Create a comprehensive strategic plan for this creative project:

**REQUEST:** "${userRequest}"${contextInfo}

Generate a detailed strategic document that includes:
1. Brand concept and creative direction
2. Complete design system specifications
3. Technical implementation details
4. Usage guidelines and brand extensions
5. Professional implementation strategy

Focus on creating actionable, professional-grade strategic documentation with precise specifications.`,
      });

      // Parse the response into structured components
      const sections = strategicPlan.split(/(?=###|\n\n(?=[A-Z][^a-z]*:)|\n\n(?=\*\*[A-Z][^*]*\*\*:))/);

      // Create structured strategic plan response
      const strategicPlanResponse = {
        success: true,
        userRequest,
        strategicPlan: strategicPlan.trim(),
        concept: extractSection(strategicPlan, ['concept', 'direction', 'theme']),
        designSystem: extractSection(strategicPlan, ['design system', 'architecture', 'elements']),
        technical: extractSection(strategicPlan, ['technical', 'specifications', 'measurements']),
        guidelines: extractSection(strategicPlan, ['guidelines', 'usage', 'implementation']),
        colorSystem: extractColors(strategicPlan),
        typography: extractTypography(strategicPlan),
        status: 'strategic_planning' as const,
        timestamp: new Date().toISOString(),
      };

      // Format the response for display
      const formattedResponse = `
🧠 **Strategic Creative Planning**

**Project:** "${userRequest}"

${strategicPlan}

---
**🎯 Strategy Status:** Comprehensive strategic direction complete
**📋 Next Phase:** Ready for detailed design specifications
**⚡ Implementation:** Technical documentation and visual generation ready

*This strategic plan provides complete creative direction with professional-grade specifications for immediate implementation.*
      `.trim();

      return {
        ...strategicPlanResponse,
        formattedResponse,
        readyForDesignDescription: true,
        professionalGrade: true,
        aiGenerated: true,
        nextAction: "Proceed to design_description tool for technical specifications",
        workflowPhase: "strategic_planning_complete"
      };
    } catch (error) {
      console.error('💥 Smart plan error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to create strategic plan',
        userRequest,
        timestamp: new Date().toISOString(),
      };
    }
  },
});

// Helper function to extract specific sections from the strategic plan
function extractSection(text: string, keywords: string[]): string {
  const lines = text.split('\\n');
  let sectionContent = '';
  let inSection = false;

  for (const line of lines) {
    const lowerLine = line.toLowerCase();

    // Check if this line starts a relevant section
    if (keywords.some(keyword => lowerLine.includes(keyword))) {
      inSection = true;
      sectionContent += line + '\\n';
      continue;
    }

    // Check if we've hit a new section header
    if (inSection && (line.startsWith('##') || line.startsWith('**'))) {
      if (!keywords.some(keyword => lowerLine.includes(keyword))) {
        break;
      }
    }

    if (inSection) {
      sectionContent += line + '\\n';
    }
  }

  return sectionContent.trim();
}

// Helper function to extract color information
function extractColors(text: string): string[] {
  const colorRegex = /#[0-9A-Fa-f]{6}|#[0-9A-Fa-f]{3}|rgb\\(\\d+,\\s*\\d+,\\s*\\d+\\)/g;
  return text.match(colorRegex) || [];
}

// Helper function to extract typography information
function extractTypography(text: string): string {
  const fontLines = text.split('\\n').filter(line =>
    line.toLowerCase().includes('font') ||
    line.toLowerCase().includes('typeface') ||
    line.toLowerCase().includes('typography')
  );
  return fontLines.join('\\n');
}