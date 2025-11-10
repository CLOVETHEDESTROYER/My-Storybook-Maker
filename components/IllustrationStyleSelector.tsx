import React from 'react';

interface IllustrationStyleSelectorProps {
  onSelectStyle: (stylePrompt: string) => void;
}

const illustrationStyles = [
  {
    name: 'Watercolor',
    description: 'Soft, dreamy, and vibrant with a whimsical feel.',
    prompt: "A whimsical and vibrant children's book watercolor illustration style, with soft edges and a dreamy quality."
  },
  {
    name: 'Cartoon',
    description: 'Playful and bold with thick outlines and bright colors.',
    prompt: 'A playful and bold cartoon style, with thick outlines and bright, solid colors, similar to modern animated shows.'
  },
  {
    name: 'Crayon Drawing',
    description: 'Charming and naive, as if drawn by a child.',
    prompt: 'A charming and naive crayon drawing style, as if drawn by a child, with waxy textures and simple shapes.'
  },
  {
    name: 'Vintage Storybook',
    description: 'Classic look with muted colors and gentle details.',
    prompt: 'A classic, vintage storybook style from the 1950s, with muted color palettes and detailed, gentle characters.'
  },
  {
    name: 'Digital Painting',
    description: 'Clean, polished, and modern with smooth gradients.',
    prompt: 'A clean and polished digital painting style, with smooth gradients and a modern, slightly glossy look.'
  },
  {
    name: '3D Claymation',
    description: 'Looks like handcrafted clay models under soft lighting.',
    prompt: "A 3D claymation style, resembling stop-motion animation. Characters and environments look handcrafted from modeling clay, with visible fingerprints and soft lighting."
  },
  {
    name: 'Felt & Fabric',
    description: 'A cozy, tactile look made from stitched felt and fabric.',
    prompt: "A cozy and tactile collage style made from stitched felt and fabric textures. Characters and scenery have a soft, handmade, and layered appearance."
  },
  {
    name: 'Gouache',
    description: 'Opaque, matte finish with bold, flat colors.',
    prompt: "A beautiful gouache illustration style with an opaque, matte finish. It features bold, flat color blocking and visible brush strokes, common in modern picture books."
  },
  {
    name: 'Geometric Shapes',
    description: 'Modern and abstract, built from simple colorful shapes.',
    prompt: "A modern and abstract illustration style built from simple geometric shapes like circles, squares, and triangles. It is colorful, clean, and playful."
  }
];

const IllustrationStyleSelector: React.FC<IllustrationStyleSelectorProps> = ({ onSelectStyle }) => {
  return (
    <div className="w-full max-w-4xl mx-auto">
      <h2 className="text-3xl font-bold text-amber-900 text-center mb-2" style={{ fontFamily: "'Paytone One', sans-serif" }}>
        Choose an Illustration Style
      </h2>
      <p className="text-center text-amber-700 mb-8">This will decide the look and feel of your storybook's art.</p>
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {illustrationStyles.map((style) => (
          <div
            key={style.name}
            onClick={() => onSelectStyle(style.prompt)}
            className="bg-white/60 backdrop-blur-sm p-6 rounded-2xl shadow-lg border border-amber-200 cursor-pointer hover:shadow-2xl hover:border-amber-400 hover:-translate-y-2 transition-all duration-300 flex flex-col text-center"
          >
            <h3 className="text-xl font-bold text-amber-800 mb-2">{style.name}</h3>
            <p className="text-amber-700 flex-grow">{style.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default IllustrationStyleSelector;
