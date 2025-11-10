import React, { useState, useCallback, useEffect } from 'react';
import { AppStep } from './types';
import type { ChildInfo, StoryOption, StoryPage } from './types';
import * as geminiService from './services/geminiService';

import WelcomeScreen from './components/WelcomeScreen';
import StoryOptions from './components/StoryOptions';
import LoadingIndicator from './components/LoadingIndicator';
import { IllustrationWizard } from './components/IllustrationWizard';
import StorybookView from './components/StorybookView';
import IllustrationStyleSelector from './components/IllustrationStyleSelector';

const App: React.FC = () => {
  const [appStep, setAppStep] = useState<AppStep>(AppStep.WELCOME);
  const [childInfo, setChildInfo] = useState<ChildInfo | null>(null);
  const [storyOptions, setStoryOptions] = useState<StoryOption[]>([]);
  const [selectedStory, setSelectedStory] = useState<StoryOption | null>(null);
  const [fullStory, setFullStory] = useState<StoryPage[]>([]);
  const [generationProgress, setGenerationProgress] = useState({ current: 0, total: 0 });
  const [error, setError] = useState<string | null>(null);
  const [backgroundImageUrl, setBackgroundImageUrl] = useState<string | null>(null);

  // State to hold character details between wizard and generation steps
  const [characterDescription, setCharacterDescription] = useState('');
  const [characterImage, setCharacterImage] = useState<{imageBase64: string, mimeType: string} | null>(null);

  useEffect(() => {
    const svgPattern = "url('data:image/svg+xml,%3Csvg%20width%3D%2240%22%20height%3D%2240%22%20viewBox%3D%220%200%2040%2040%22%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%3E%3Cpath%20d%3D%22M20%200v20M0%2020h20%22%20fill%3D%22none%22%20stroke%3D%22%23fef3c7%22%20stroke-width%3D%221%22/%3E%3C/svg%3E')";
    setBackgroundImageUrl(svgPattern); // Set initial background

    const createBackground = async () => {
      try {
        const imageData = await geminiService.generateWelcomeImage();
        setBackgroundImageUrl(`url(data:image/png;base64,${imageData})`);
      } catch (err) {
        console.error("Failed to generate background image:", err);
        // Fallback to SVG pattern is already set, so no need to do anything here.
      }
    };

    createBackground();
  }, []);

  const handleError = (err: any) => {
    setError(err.message || 'An unexpected error occurred.');
    setAppStep(AppStep.WELCOME); // Reset to start on error
  };

  const handleGenerateOptions = useCallback(async (info: ChildInfo) => {
    setChildInfo(info);
    setAppStep(AppStep.GENERATING_OPTIONS);
    setError(null);
    try {
      const options = await geminiService.generateStoryOptions(info.name, info.age, info.interests);
      setStoryOptions(options);
      setAppStep(AppStep.SHOWING_OPTIONS);
    } catch (err) {
      handleError(err);
    }
  }, []);

  const handleSelectOption = useCallback(async (option: StoryOption) => {
    if (!childInfo) return;
    setSelectedStory(option);
    setAppStep(AppStep.GENERATING_STORY);
    setError(null);
    try {
      const story = await geminiService.generateFullStory(option, childInfo.name, childInfo.age);
      setFullStory(story);
      setAppStep(AppStep.ILLUSTRATION_WIZARD);
    } catch (err) {
      handleError(err);
    }
  }, [childInfo]);
  
  const handleIllustrationDetails = useCallback((description: string, imageBase64?: string, mimeType?: string) => {
    setCharacterDescription(description);
    if (imageBase64 && mimeType) {
      setCharacterImage({ imageBase64, mimeType });
    } else {
      setCharacterImage(null);
    }
    setAppStep(AppStep.SELECTING_STYLE);
  }, []);

  const handleSelectStyleAndGenerate = useCallback(async (stylePrompt: string) => {
    setAppStep(AppStep.GENERATING_IMAGES);
    setError(null);
    setGenerationProgress({ current: 0, total: fullStory.length });

    const storyWithIllustrations: StoryPage[] = [...fullStory];
    let previousImage: string | undefined = undefined; // Track the previously generated image

    for (let i = 0; i < fullStory.length; i++) {
        try {
            setGenerationProgress({ current: i + 1, total: fullStory.length });
            const page = fullStory[i];
            const imageData = await geminiService.generateIllustration(
                page.text,
                characterDescription,
                stylePrompt,
                characterImage?.imageBase64,
                characterImage?.mimeType,
                previousImage // Pass the previous image
            );
            storyWithIllustrations[i] = { ...page, imageUrl: imageData };
            setFullStory([...storyWithIllustrations]); // Update state incrementally
            previousImage = imageData; // Update previousImage for the next iteration
        } catch (err) {
            console.error(`Failed to generate image for page ${i+1}:`, err);
            // Continue to the next page even if one fails
        }
    }

    setAppStep(AppStep.VIEWING_STORYBOOK);
  }, [fullStory, characterDescription, characterImage]);

  const handleRestart = () => {
    setAppStep(AppStep.WELCOME);
    setChildInfo(null);
    setStoryOptions([]);
    setSelectedStory(null);
    setFullStory([]);
    setError(null);
    setCharacterDescription('');
    setCharacterImage(null);
  };

  const renderContent = () => {
    if (error) {
        return (
            <div className="w-full max-w-md mx-auto bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg text-center">
                <p className="font-bold">Oops! Something went wrong.</p>
                <p>{error}</p>
                <button onClick={handleRestart} className="mt-4 bg-red-500 text-white font-bold py-2 px-4 rounded hover:bg-red-700">
                    Try Again
                </button>
            </div>
        );
    }
    
    switch (appStep) {
      case AppStep.WELCOME:
        return <WelcomeScreen onGenerate={handleGenerateOptions} />;
      case AppStep.GENERATING_OPTIONS:
        return <LoadingIndicator message="Dreaming up some wonderful story ideas..." />;
      case AppStep.SHOWING_OPTIONS:
        return <StoryOptions options={storyOptions} onSelect={handleSelectOption} />;
      case AppStep.GENERATING_STORY:
        return <LoadingIndicator message={`Writing the tale of "${selectedStory?.title}"...`} />;
      case AppStep.ILLUSTRATION_WIZARD:
        return <IllustrationWizard onDetailsSubmitted={handleIllustrationDetails} childName={childInfo?.name || 'your child'}/>;
      case AppStep.SELECTING_STYLE:
        return <IllustrationStyleSelector onSelectStyle={handleSelectStyleAndGenerate} />;
      case AppStep.GENERATING_IMAGES:
        return <LoadingIndicator message={`Painting with pixels... Page ${generationProgress.current} of ${generationProgress.total}`} />;
      case AppStep.VIEWING_STORYBOOK:
        return <StorybookView story={fullStory} title={selectedStory?.title || 'My Storybook'} onRestart={handleRestart}/>;
      default:
        return <div>Invalid state</div>;
    }
  };

  return (
    <div
      className="min-h-screen w-full bg-cover bg-center transition-all duration-1000"
      style={{ 
        backgroundImage: backgroundImageUrl || 'none', 
        backgroundColor: '#FEFBF3' // Corresponds to bg-amber-50
      }}
    >
      <div className="min-h-screen w-full flex items-center justify-center p-4">
        {renderContent()}
      </div>
    </div>
  );
};

export default App;