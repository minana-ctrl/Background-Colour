![Banner image](https://user-images.githubusercontent.com/10284570/173569848-c624317f-42b1-45a6-ab09-f0ea3c247648.png)

# n8n-nodes-background-colour

Background Fill: replace transparency with a solid background color using sharp.

## Install

```
npm install n8n-nodes-background-colour
```

## Usage

- Add the Background Fill node.
- Configure:
  - Binary Property: input binary key (default `image`)
  - Hex Color: e.g. `#0A84FF`
  - Output Property: binary key to write (default `output`)
  - Output Format: PNG | JPEG | WEBP
  - Resize to Input Size: keep original dimensions

### Example

Given a PNG with transparent areas in `binary.image`, the node outputs an image with the background filled to the specified color at `binary.output`.

## License

MIT
