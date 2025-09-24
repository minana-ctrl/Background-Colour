import type { IExecuteFunctions, INodeExecutionData, INodeType, INodeTypeDescription } from 'n8n-workflow';
import { NodeConnectionTypes } from 'n8n-workflow';

export class BackgroundColour implements INodeType {
  description: INodeTypeDescription = {
    displayName: 'Background Colour',
    name: 'backgroundColour',
    group: ['transform'],
    version: 1,
    description: 'Set a background colour value on each item',
    defaults: {
      name: 'Background Colour',
    },
    inputs: [NodeConnectionTypes.Main],
    outputs: [NodeConnectionTypes.Main],
    usableAsTool: true,
    properties: [
      {
        displayName: 'Colour',
        name: 'colour',
        type: 'string',
        default: '#ffffff',
        placeholder: 'e.g. #ff9900 or red or rgb(255,0,0)',
        description: 'The background colour to set on each input item',
      },
      {
        displayName: 'Output Field',
        name: 'fieldName',
        type: 'string',
        default: 'backgroundColour',
        placeholder: 'backgroundColour',
        description: 'Name of the field to write the colour value to',
      },
    ],
  };

  async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
    const items = this.getInputData();

    for (let itemIndex = 0; itemIndex < items.length; itemIndex++) {
      const colour = this.getNodeParameter('colour', itemIndex, '#ffffff') as string;
      const fieldName = this.getNodeParameter('fieldName', itemIndex, 'backgroundColour') as string;

      const item = items[itemIndex];
      if (!item.json || typeof item.json !== 'object') {
        item.json = {};
      }
      // Assign the colour value to the desired field
      (item.json as Record<string, unknown>)[fieldName] = colour;
    }

    return [items];
  }
}


