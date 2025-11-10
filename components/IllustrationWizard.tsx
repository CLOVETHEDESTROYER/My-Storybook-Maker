import React, { useState } from 'react';
import { fileToBase64 } from '../utils/fileUtils';

interface IllustrationWizardProps {
  onDetailsSubmitted: (description: string, imageBase64?: string, mimeType?: string) => void;
  childName: string;
}

type Tab = 'describe' | 'upload';

export const IllustrationWizard: React.FC<IllustrationWizardProps> = ({ onDetailsSubmitted, childName }) => {
  const [activeTab, setActiveTab] = useState<Tab>('describe');
  const [description, setDescription] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (activeTab === 'describe' && description) {
      onDetailsSubmitted(description);
    } else if (activeTab === 'upload' && imageFile) {
      const imageBase64 = await fileToBase64(imageFile);
      onDetailsSubmitted(description || `The child in the photo`, imageBase64, imageFile.type);
    }
  };

  const TabButton: React.FC<{ tab: Tab; label: string }> = ({ tab, label }) => (
    <button
      onClick={() => setActiveTab(tab)}
      className={`px-6 py-2 rounded-t-lg font-semibold transition-colors ${
        activeTab === tab
          ? 'bg-white/70 text-amber-800'
          : 'bg-amber-200/50 text-amber-700 hover:bg-amber-200/80'
      }`}
    >
      {label}
    </button>
  );

  return (
    <div className="w-full max-w-2xl mx-auto">
      <h2 className="text-3xl font-bold text-amber-900 text-center mb-2" style={{ fontFamily: "'Paytone One', sans-serif" }}>
        Bring {childName} into the Story!
      </h2>
      <p className="text-center text-amber-700 mb-6">Help the AI draw {childName} by providing a reference.</p>

      <div className="flex justify-center border-b border-amber-300">
        <TabButton tab="describe" label="Describe" />
        <TabButton tab="upload" label="Upload a Photo" />
      </div>

      <div className="bg-white/50 backdrop-blur-sm p-8 rounded-b-2xl shadow-lg border border-t-0 border-amber-200">
        <form onSubmit={handleSubmit}>
          {activeTab === 'describe' && (
            <div className="space-y-4">
              <label htmlFor="description" className="block text-sm font-medium text-amber-800">
                Describe {childName}'s appearance (e.g., hair color, style, eye color, clothing style). The more detail, the better!
              </label>
              <textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-4 py-2 border border-amber-300 rounded-lg focus:ring-amber-500 focus:border-amber-500 transition"
                rows={5}
                placeholder={`e.g., ${childName} has curly brown hair, big blue eyes, and loves wearing a yellow raincoat.`}
                required
              />
            </div>
          )}

          {activeTab === 'upload' && (
            <div className="space-y-4">
               <label htmlFor="description-optional" className="block text-sm font-medium text-amber-800">
                (Optional) Add a brief description to guide the AI.
              </label>
               <textarea
                id="description-optional"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-4 py-2 border border-amber-300 rounded-lg focus:ring-amber-500 focus:border-amber-500 transition"
                rows={2}
                placeholder="e.g., wearing a superhero costume"
              />
              <div className="mt-4">
                <label htmlFor="file-upload" className="block text-sm font-medium text-amber-800 mb-2">
                  Upload a clear photo of your child.
                </label>
                <input id="file-upload" type="file" accept="image/*" onChange={handleFileChange} className="block w-full text-sm text-amber-700 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-amber-100 file:text-amber-800 hover:file:bg-amber-200" required />
                {imagePreview && <img src={imagePreview} alt="Preview" className="mt-4 rounded-lg shadow-md max-h-48 mx-auto" />}
              </div>
            </div>
          )}

          <button
            type="submit"
            className="mt-6 w-full bg-amber-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-amber-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-amber-500 transition-transform transform hover:scale-105"
          >
            Choose Illustration Style
          </button>
        </form>
      </div>
    </div>
  );
};