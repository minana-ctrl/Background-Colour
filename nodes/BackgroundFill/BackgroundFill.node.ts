import type {
  IExecuteFunctions,
  INodeExecutionData,
  INodeType,
  INodeTypeDescription,
} from 'n8n-workflow';
import { NodeConnectionTypes } from 'n8n-workflow';
import sharp from 'sharp';

function normalizeHex(input?: string): string {
  if (!input) return '#FFFFFF';
  const trimmed = input.trim();
  return trimmed.startsWith('#') ? trimmed : `#${trimmed}`;
}

export class BackgroundFill implements INodeType {
  description: INodeTypeDescription = {
    displayName: 'Background Fill',
    name: 'backgroundFill',
    group: ['transform'],
    icon: { light: 'file:image.svg', dark: 'file:image.svg' },
    version: 1,
    description: 'Replace transparency with a solid background color',
    defaults: { name: 'Background Fill' },
    inputs: [NodeConnectionTypes.Main],
    outputs: [NodeConnectionTypes.Main],
    properties: [
      {
        displayName: 'Binary Property',
        name: 'binaryPropertyName',
        type: 'string',
        default: 'image',
        description: 'Name of the binary property that contains the image with transparency',
        required: true,
      },
      {
        displayName: 'Hex Color',
        name: 'hex',
        type: 'string',
        default: '#FFFFFF',
        placeholder: '#0A84FF',
        description: 'Background color. Accepts #RRGGBB or RRGGBB',
        required: true,
      },
      {
        displayName: 'Output Property',
        name: 'outputBinaryPropertyName',
        type: 'string',
        default: 'output',
        description: 'Binary property to write the result to',
      },
      {
        displayName: 'Output Format',
        name: 'format',
        type: 'options',
        options: [
          { name: 'PNG', value: 'png' },
          { name: 'JPEG', value: 'jpeg' },
          { name: 'WEBP', value: 'webp' },
        ],
        default: 'png',
        description: 'Image format for the output',
      },
      {
        displayName: 'Resize to Input Size',
        name: 'forceInputSize',
        type: 'boolean',
        default: true,
        description: 'If enabled, uses the input image dimensions',
      },
    ],
  };

  async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
    const items = this.getInputData();
    const returnItems: INodeExecutionData[] = [];

    for (let i = 0; i < items.length; i++) {
      const binKey = this.getNodeParameter('binaryPropertyName', i) as string;
      const hex = normalizeHex(this.getNodeParameter('hex', i) as string);
      const outKey = this.getNodeParameter('outputBinaryPropertyName', i) as string;
      const format = this.getNodeParameter('format', i) as 'png' | 'jpeg' | 'webp';
      const forceInputSize = this.getNodeParameter('forceInputSize', i) as boolean;

      const item = { ...items[i] };
      if (!item.binary || !item.binary[binKey]) {
        throw new Error(`Item ${i}: binary "${binKey}" not found`);
      }

      const inputBuffer = await this.helpers.getBinaryDataBuffer(i, binKey);

      const img = sharp(inputBuffer).ensureAlpha();
      const meta = await img.metadata();
      const width = meta.width ?? 2048;
      const height = meta.height ?? 2048;

      const bg = sharp({
        create: {
          width: forceInputSize ? width : meta.width ?? width,
          height: forceInputSize ? height : meta.height ?? height,
          channels: 4,
          background: hex,
        },
      });

      const overPng = await img.png().toBuffer();
      let pipeline = bg.composite([{ input: overPng, left: 0, top: 0 }]).flatten({ background: hex });

      let outBuf: Buffer;
      let mimeType: string;

      if (format === 'png') {
        outBuf = await pipeline.png().toBuffer();
        mimeType = 'image/png';
      } else if (format === 'jpeg') {
        outBuf = await pipeline.jpeg({ quality: 90 }).toBuffer();
        mimeType = 'image/jpeg';
      } else {
        outBuf = await pipeline.webp({ quality: 90 }).toBuffer();
        mimeType = 'image/webp';
      }

      const inputBinary = item.binary[binKey];
      const baseName = inputBinary.fileName?.replace(/\.(png|jpg|jpeg|webp)$/i, '') || 'image';
      const fileExt = format === 'png' ? 'png' : format === 'jpeg' ? 'jpg' : 'webp';
      const fileName = `${baseName}_bg.${fileExt}`;

      const prepared = await this.helpers.prepareBinaryData(outBuf, fileName, mimeType);
      item.binary = item.binary ?? {};
      item.binary[outKey] = prepared;

      returnItems.push(item);
    }

    return [returnItems];
  }
}


