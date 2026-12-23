import { Icon, addCollection } from "@iconify/react";
import solar from "@iconify-json/solar/icons.json";
addCollection(solar);
export default function SolarIcon({ name, size = 19, ...props }) {
  return (
    <Icon icon={`solar:${name}-linear`} width={size} height={size} {...props} />
  );
}
