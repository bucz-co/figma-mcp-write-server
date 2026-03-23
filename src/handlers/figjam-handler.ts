import { ToolHandler, Tool } from '../types/index.js';
import { UnifiedHandler, UnifiedHandlerConfig, UnifiedParamConfigs } from '../utils/unified-handler.js';

export class FigjamHandler implements ToolHandler {
  private unifiedHandler: UnifiedHandler;

  constructor(sendToPluginFn: (request: any) => Promise<any>) {
    this.unifiedHandler = new UnifiedHandler(sendToPluginFn);
  }

  getTools(): Tool[] {
    return [
      {
        name: 'figjam_elements',
        description: 'Create and update FigJam-specific elements: sticky notes, connectors, and shapes with text. Use this tool when working with FigJam boards. Supports bulk operations for sticky notes and shapes.',
        inputSchema: {
          type: 'object',
          properties: {
            operation: {
              type: 'string',
              enum: ['create_sticky', 'create_connector', 'create_shape_with_text', 'update_sticky', 'update_shape_with_text'],
              description: 'FigJam operation to perform'
            },
            nodeId: {
              oneOf: [
                { type: 'string' },
                { type: 'array', items: { type: 'string' } }
              ],
              description: 'Node ID(s) for update operations'
            },
            parentId: {
              type: 'string',
              description: 'Optional parent container ID (e.g., section ID) for create operations'
            },
            text: {
              oneOf: [
                { type: 'string' },
                { type: 'array', items: { type: 'string' } }
              ],
              description: 'Text content for sticky notes, shapes, or connectors. Array for bulk creation.'
            },
            name: {
              oneOf: [
                { type: 'string' },
                { type: 'array', items: { type: 'string' } }
              ],
              description: 'Node name(s)'
            },
            x: {
              oneOf: [
                { type: 'number' },
                { type: 'array', items: { type: 'number' } }
              ],
              description: 'X position(s)'
            },
            y: {
              oneOf: [
                { type: 'number' },
                { type: 'array', items: { type: 'number' } }
              ],
              description: 'Y position(s)'
            },
            width: {
              oneOf: [
                { type: 'number' },
                { type: 'array', items: { type: 'number' } }
              ],
              description: 'Width(s) for shapes'
            },
            height: {
              oneOf: [
                { type: 'number' },
                { type: 'array', items: { type: 'number' } }
              ],
              description: 'Height(s) for shapes'
            },
            stickyColor: {
              oneOf: [
                { type: 'string', enum: ['GRAY', 'ORANGE', 'YELLOW', 'GREEN', 'CYAN', 'BLUE', 'VIOLET', 'PINK', 'RED', 'LIGHT_GRAY', 'TEAL'] },
                { type: 'array', items: { type: 'string' } }
              ],
              description: 'Sticky note color(s). Valid: GRAY, ORANGE, YELLOW, GREEN, CYAN, BLUE, VIOLET, PINK, RED, LIGHT_GRAY, TEAL'
            },
            authorVisible: {
              oneOf: [
                { type: 'boolean' },
                { type: 'array', items: { type: 'boolean' } }
              ],
              description: 'Show/hide author on sticky notes'
            },
            fontSize: {
              oneOf: [
                { type: 'number' },
                { type: 'array', items: { type: 'number' } }
              ],
              description: 'Font size for sticky note text'
            },
            shapeType: {
              oneOf: [
                { type: 'string', enum: ['SQUARE', 'ELLIPSE', 'ROUNDED_RECTANGLE', 'DIAMOND', 'TRIANGLE_UP', 'TRIANGLE_DOWN', 'PARALLELOGRAM_RIGHT', 'PARALLELOGRAM_LEFT', 'ENG_DATABASE', 'ENG_QUEUE', 'ENG_FILE', 'ENG_FOLDER'] },
                { type: 'array', items: { type: 'string' } }
              ],
              description: 'Shape type for create_shape_with_text. Default: ROUNDED_RECTANGLE'
            },
            fillColor: {
              oneOf: [
                { type: 'string', pattern: '^#[0-9A-Fa-f]{6}$' },
                { type: 'array', items: { type: 'string', pattern: '^#[0-9A-Fa-f]{6}$' } }
              ],
              description: 'Fill color(s) in hex format for shapes'
            },
            // Connector-specific
            startNodeId: {
              type: 'string',
              description: 'Start node ID for connector'
            },
            endNodeId: {
              type: 'string',
              description: 'End node ID for connector'
            },
            startMagnet: {
              type: 'string',
              enum: ['AUTO', 'TOP', 'BOTTOM', 'LEFT', 'RIGHT'],
              description: 'Magnet position on start node for connector. Default: AUTO'
            },
            endMagnet: {
              type: 'string',
              enum: ['AUTO', 'TOP', 'BOTTOM', 'LEFT', 'RIGHT'],
              description: 'Magnet position on end node for connector. Default: AUTO'
            },
            connectorType: {
              type: 'string',
              enum: ['ELBOWED', 'STRAIGHT', 'CURVE'],
              description: 'Connector line type. Default: ELBOWED'
            },
            strokeColor: {
              type: 'string',
              pattern: '^#[0-9A-Fa-f]{6}$',
              description: 'Stroke color in hex format for connectors'
            },
            strokeWeight: {
              type: 'number',
              minimum: 0,
              description: 'Stroke weight in pixels for connectors'
            }
          },
          required: ['operation']
        },
        examples: [
          '{"operation": "create_sticky", "text": "Hello World", "stickyColor": "YELLOW", "x": 100, "y": 100}',
          '{"operation": "create_sticky", "text": ["Step 1", "Step 2", "Step 3"], "stickyColor": ["PINK", "BLUE", "GREEN"], "x": [0, 300, 600], "y": [0, 0, 0]}',
          '{"operation": "create_connector", "startNodeId": "123:456", "endNodeId": "123:789", "connectorType": "ELBOWED", "strokeColor": "#FF7EDC"}',
          '{"operation": "create_shape_with_text", "text": "Process", "shapeType": "ROUNDED_RECTANGLE", "fillColor": "#69C9EE", "x": 200, "y": 200}',
          '{"operation": "create_shape_with_text", "text": ["Start", "Process", "End"], "shapeType": ["ELLIPSE", "ROUNDED_RECTANGLE", "ELLIPSE"], "x": [0, 300, 600], "y": [0, 0, 0]}',
          '{"operation": "update_sticky", "nodeId": "123:456", "text": "Updated text", "stickyColor": "GREEN"}',
          '{"operation": "update_shape_with_text", "nodeId": "123:789", "text": "New label", "fillColor": "#B66FEA"}'
        ]
      }
    ];
  }

  async handle(toolName: string, args: any): Promise<any> {
    if (toolName !== 'figjam_elements') {
      throw new Error(`Unknown tool: ${toolName}`);
    }

    const config: UnifiedHandlerConfig = {
      toolName: 'figjam_elements',
      operation: 'figjam',
      bulkParams: ['operation', 'nodeId', 'parentId', 'text', 'name', 'x', 'y', 'width', 'height', 'stickyColor', 'authorVisible', 'fontSize', 'shapeType', 'fillColor', 'startNodeId', 'endNodeId', 'startMagnet', 'endMagnet', 'connectorType', 'strokeColor', 'strokeWeight'],
      paramConfigs: {
        ...UnifiedParamConfigs.basic(),
        nodeId: { expectedType: 'array' as const, arrayItemType: 'string' as const, allowSingle: true },
        parentId: { expectedType: 'string' as const },
        text: { expectedType: 'array' as const, arrayItemType: 'string' as const, allowSingle: true },
        name: { expectedType: 'array' as const, arrayItemType: 'string' as const, allowSingle: true },
        x: { expectedType: 'array' as const, arrayItemType: 'number' as const, allowSingle: true },
        y: { expectedType: 'array' as const, arrayItemType: 'number' as const, allowSingle: true },
        width: { expectedType: 'array' as const, arrayItemType: 'number' as const, allowSingle: true },
        height: { expectedType: 'array' as const, arrayItemType: 'number' as const, allowSingle: true },
        stickyColor: { expectedType: 'array' as const, arrayItemType: 'string' as const, allowSingle: true },
        authorVisible: { expectedType: 'array' as const, arrayItemType: 'boolean' as const, allowSingle: true },
        fontSize: { expectedType: 'array' as const, arrayItemType: 'number' as const, allowSingle: true },
        shapeType: { expectedType: 'array' as const, arrayItemType: 'string' as const, allowSingle: true },
        fillColor: { expectedType: 'array' as const, arrayItemType: 'string' as const, allowSingle: true },
        startNodeId: { expectedType: 'string' as const },
        endNodeId: { expectedType: 'string' as const },
        startMagnet: { expectedType: 'string' as const },
        endMagnet: { expectedType: 'string' as const },
        connectorType: { expectedType: 'string' as const },
        strokeColor: { expectedType: 'string' as const },
        strokeWeight: { expectedType: 'number' as const }
      },
      pluginMessageType: 'MANAGE_FIGJAM',
      operationParameters: {
        create_sticky: ['parentId', 'text', 'name', 'x', 'y', 'stickyColor', 'authorVisible', 'fontSize'],
        create_connector: ['startNodeId', 'endNodeId', 'startMagnet', 'endMagnet', 'connectorType', 'strokeColor', 'strokeWeight', 'name', 'text'],
        create_shape_with_text: ['parentId', 'text', 'name', 'x', 'y', 'width', 'height', 'shapeType', 'fillColor'],
        update_sticky: ['nodeId', 'text', 'name', 'x', 'y', 'stickyColor'],
        update_shape_with_text: ['nodeId', 'text', 'name', 'x', 'y', 'fillColor']
      }
    };

    return this.unifiedHandler.handle(args, config);
  }
}
