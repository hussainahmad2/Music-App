interface LEDIndicatorProps {
  active: boolean;
  color: 'green' | 'red' | 'orange';
  'data-testid'?: string;
}

export default function LEDIndicator({ active, color, 'data-testid': testId }: LEDIndicatorProps) {
  const getColorClass = () => {
    if (!active) return '';
    
    switch (color) {
      case 'green':
        return 'active-green';
      case 'red':
        return 'active-red';
      case 'orange':
        return 'active-orange';
      default:
        return '';
    }
  };

  return (
    <div
      className={`led-indicator ${getColorClass()}`}
      data-testid={testId}
    />
  );
}
