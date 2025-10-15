import { Card } from "@/components/ui/card";

interface AdPlaceholderProps {
  adUnitId?: string;
  size?: 'banner' | 'large' | 'rectangle';
  className?: string;
}

export const AdPlaceholder = ({ 
  adUnitId = 'ca-app-pub-XXXXXXXXXXXXXXXX/YYYYYYYYYY',
  size = 'banner',
  className = ''
}: AdPlaceholderProps) => {
  const sizes = {
    banner: { width: '320px', height: '50px' },
    large: { width: '320px', height: '100px' },
    rectangle: { width: '300px', height: '250px' }
  };

  const dimensions = sizes[size];

  return (
    <Card 
      className={`glass-card border-white/10 flex items-center justify-center ${className}`}
      style={{ width: dimensions.width, height: dimensions.height }}
      data-ad-unit-id={adUnitId}
    >
      <div className="text-center text-muted-foreground text-xs">
        <p>Ad Space</p>
        <p className="text-[10px] mt-1 opacity-50">{adUnitId}</p>
      </div>
    </Card>
  );
};
