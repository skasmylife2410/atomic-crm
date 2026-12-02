// The site is drawn at phone width, then scaled down to fit the card.
const PHONE_WIDTH = 390;
const PHONE_HEIGHT = 720;
const SCALE = 0.5;

export const WebsitePreview = ({
  url,
  name,
}: {
  url: string;
  name: string;
}) => (
  <div
    className="relative overflow-hidden rounded-md border border-border bg-background"
    style={{ width: PHONE_WIDTH * SCALE, height: PHONE_HEIGHT * SCALE }}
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
        transform: `scale(${SCALE})`,
      }}
    />
  </div>
);
