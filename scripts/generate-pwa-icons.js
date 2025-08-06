/**
 * Script simple para generar iconos básicos de PWA
 * En producción, usar herramientas profesionales como Photoshop, GIMP o herramientas online
 */

const fs = require('fs');
const path = require('path');

// Crear un SVG básico como base
const createBasicIcon = (size) => {
  return `<svg width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">
    <rect width="${size}" height="${size}" fill="#3b82f6" rx="${size * 0.15}"/>
    <text x="50%" y="50%" font-family="Arial, sans-serif" font-size="${size * 0.4}" 
          fill="white" text-anchor="middle" dy="0.1em" font-weight="bold">M</text>
  </svg>`;
};

// Tamaños de iconos necesarios para PWA
const iconSizes = [
  57, 60, 72, 76, 96, 114, 120, 128, 144, 152, 180, 192, 384, 512
];

// Crear directorio si no existe
const iconsDir = path.join(__dirname, '..', 'public', 'icons');

console.log('📱 Generando iconos básicos para PWA...');

iconSizes.forEach(size => {
  const svgContent = createBasicIcon(size);
  const filename = `icon-${size}x${size}.svg`;
  const filepath = path.join(iconsDir, filename);
  
  fs.writeFileSync(filepath, svgContent);
  console.log(`✅ Creado: ${filename}`);
});

// Crear favicon básico
const faviconSvg = createBasicIcon(32);
fs.writeFileSync(path.join(iconsDir, '..', 'favicon.svg'), faviconSvg);

console.log('🎉 Iconos básicos generados');
console.log('💡 Recomendación: Usar herramientas profesionales para iconos finales');
console.log('🔗 Sugerencias: https://realfavicongenerator.net/ o https://www.pwabuilder.com/');