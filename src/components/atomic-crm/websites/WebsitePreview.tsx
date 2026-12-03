// The site is drawn at phone width, then scaled down to fit the card.
const PHONE_WIDTH = 390;
const PHONE_HEIGHT = 720;
const DEFAULT_SCALE = 0.5;

export const WebsitePreview = ({
  url,
  name,
  scale = DEFAULT_SCALE,
}: {
  url: string;
  name: string;
  scale?: number;
}) => (
  <div
    className="relative overflow-hidden rounded-md border border-border bg-background"
    style={{ width: PHONE_WIDTH * scale, height: PHONE_HEIGHT * scale }}
  >
    <iframe
      src={url}
      title={`Preview of ${name}`}
      loading="lazy"
      tabIndex={-1}
      aria-hidden="true"
      sandbox="allow-scripts allow-same-origin"
      className="pointer-events-none origin-top-left border-0"
      style={{
        width: PHONE_WIDTH,
        height: PHONE_HEIGHT,
        transform: `scale(${scale})`,
      }}
    />
  </div>
);
