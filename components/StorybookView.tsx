import React, { useState, useRef, useEffect } from 'react';
import type { StoryPage } from '../types';

declare const jspdf: any;
declare const html2canvas: any;

interface StorybookViewProps {
  story: StoryPage[];
  title: string;
  onRestart: () => void;
}

const StorybookView: React.FC<StorybookViewProps> = ({ story, title, onRestart }) => {
  const [currentPage, setCurrentPage] = useState(0);
  const [isDownloading, setIsDownloading] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const storybookRef = useRef<HTMLDivElement>(null);

  const handleDownload = async () => {
    if (!storybookRef.current) return;
    setIsDownloading(true);
    const { jsPDF } = jspdf;
    const pdf = new jsPDF('p', 'px', 'a4');
    const pageElements = storybookRef.current.querySelectorAll('.pdf-page');

    for (let i = 0; i < pageElements.length; i++) {
        const page = pageElements[i] as HTMLElement;
        const canvas = await html2canvas(page, { scale: 2 });
        const imgData = canvas.toDataURL('image/png');
        
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = pdf.internal.pageSize.getHeight();
        const imgProps = pdf.getImageProperties(imgData);
        const ratio = imgProps.height / imgProps.width;
        const imgHeight = pdfWidth * ratio;

        if (i > 0) {
            pdf.addPage();
        }
        pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, imgHeight > pdfHeight ? pdfHeight : imgHeight);
    }
    
    pdf.save(`${title.replace(/\s+/g, '_')}.pdf`);
    setIsDownloading(false);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleShare = async () => {
    const shareUrl = window.location.href;
    const shareText = `I just created an amazing story called "${title}" with the AI Storybook Maker! You can create your own here:`;
    const shareTitle = `My Storybook: ${title}`;

    if (navigator.share) {
        try {
            await navigator.share({
                title: shareTitle,
                text: shareText,
                url: shareUrl,
            });
        } catch (error) {
            console.error('Error sharing:', error);
        }
    } else {
        setShowShareModal(true);
    }
  };
  
  const PageDisplay = ({ page }: { page: StoryPage }) => {
    const [imageLoaded, setImageLoaded] = useState(false);

    useEffect(() => {
        setImageLoaded(false);
    }, [page.imageUrl]);

    return (
        <div className="flex-shrink-0 w-full flex flex-col items-center">
            <div className="w-full aspect-square bg-amber-100 rounded-lg shadow-inner flex items-center justify-center overflow-hidden border-4 border-white/50">
                {page.imageUrl ? (
                    <img 
                        src={`data:image/png;base64,${page.imageUrl}`} 
                        alt={`Illustration for page ${page.page}`} 
                        onLoad={() => setImageLoaded(true)}
                        className={`w-full h-full object-cover transition-opacity duration-700 ease-in-out ${imageLoaded ? 'opacity-100' : 'opacity-0'}`}
                    />
                ) : (
                     <div className="text-amber-400">Generating image...</div>
                )}
            </div>
            <p className="mt-4 text-center text-amber-800 text-lg leading-relaxed">{page.text}</p>
        </div>
    );
  };

  const ShareModal = () => {
    if (!showShareModal) return null;

    const shareUrl = window.location.href;
    const text = `I created a story called "${title}"! Check out this AI app and make your own!`;
    const encodedUrl = encodeURIComponent(shareUrl);
    const encodedText = encodeURIComponent(text);

    const twitterUrl = `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedText}`;
    const facebookUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`;
    const mailUrl = `mailto:?subject=Check out my story from the AI Storybook Maker!&body=${encodedText}%20${encodedUrl}`;

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setShowShareModal(false)}>
            <div className="bg-amber-50 rounded-2xl p-6 md:p-8 max-w-md w-full mx-auto shadow-2xl border border-amber-200 text-center" onClick={e => e.stopPropagation()}>
                <h3 className="text-2xl font-bold text-amber-900 mb-4" style={{ fontFamily: "'Paytone One', sans-serif" }}>
                    Share Your Story!
                </h3>
                <p className="text-amber-700 mb-6">
                    Share the magic with your friends and family.
                </p>
                
                <div className="flex justify-center gap-4 mb-6">
                    <a href={twitterUrl} target="_blank" rel="noopener noreferrer" title="Share on Twitter" className="w-12 h-12 bg-blue-400 text-white rounded-full flex items-center justify-center transition-transform transform hover:scale-110">
                        <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M24 4.557c-.883.392-1.832.656-2.828.775 1.017-.609 1.798-1.574 2.165-2.724-.951.564-2.005.974-3.127 1.195-.897-.957-2.178-1.555-3.594-1.555-3.179 0-5.515 2.966-4.797 6.045-4.091-.205-7.719-2.165-10.148-5.144-1.29 2.213-.669 5.108 1.523 6.574-.806-.026-1.566-.247-2.229-.616v.064c0 2.295 1.616 4.21 3.762 4.649-.693.188-1.432.23-2.164.084.616 1.954 2.398 3.372 4.512 3.411-1.604 1.26-3.625 2.012-5.824 2.012-.378 0-.75-.022-1.116-.065 2.073 1.336 4.541 2.108 7.14 2.108 8.571 0 13.267-7.096 13.267-13.267 0-.202-.005-.403-.014-.602A9.46 9.46 0 0024 4.557z" /></svg>
                    </a>
                    <a href={facebookUrl} target="_blank" rel="noopener noreferrer" title="Share on Facebook" className="w-12 h-12 bg-blue-600 text-white rounded-full flex items-center justify-center transition-transform transform hover:scale-110">
                        <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M22.675 0h-21.35C.589 0 0 .589 0 1.325v21.351C0 23.411.589 24 1.325 24H12.82v-9.294H9.692v-3.622h3.128V8.413c0-3.1 1.893-4.788 4.659-4.788 1.325 0 2.463.099 2.795.143v3.24l-1.918.001c-1.504 0-1.795.715-1.795 1.763v2.313h3.587l-.467 3.622h-3.12V24h6.116c.736 0 1.325-.589 1.325-1.325V1.325C24 .589 23.411 0 22.675 0z" /></svg>
                    </a>
                    <a href={mailUrl} title="Share via Email" className="w-12 h-12 bg-gray-500 text-white rounded-full flex items-center justify-center transition-transform transform hover:scale-110">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                    </a>
                </div>

                <p className="text-sm text-amber-600 mb-2">Or copy the link:</p>
                <div className="relative">
                    <input 
                        type="text" 
                        readOnly 
                        value={window.location.href}
                        className="w-full px-4 py-2 border border-amber-300 rounded-lg bg-white focus:ring-amber-500 focus:border-amber-500 transition cursor-pointer"
                        onClick={(e) => {
                          const input = e.target as HTMLInputElement;
                          input.select();
                          navigator.clipboard.writeText(input.value);
                        }}
                    />
                </div>
                
                <button 
                    onClick={() => setShowShareModal(false)} 
                    className="mt-8 w-full bg-amber-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-amber-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-amber-500 transition-transform transform hover:scale-105"
                >
                    Done
                </button>
            </div>
        </div>
    );
  }

  return (
    <div className="w-full max-w-4xl mx-auto">
        <ShareModal />
        <div className="print:hidden fixed top-0 left-0 right-0 bg-amber-100/80 backdrop-blur-sm p-4 shadow-md z-10 flex items-center justify-between">
            <h2 className="text-xl md:text-2xl font-bold text-amber-900 truncate pr-2" style={{ fontFamily: "'Paytone One', sans-serif" }}>
                {title}
            </h2>
            <div className="flex items-center gap-2">
                <button onClick={handleDownload} disabled={isDownloading} className="px-3 py-2 text-sm md:px-4 md:py-2 bg-amber-600 text-white font-semibold rounded-lg hover:bg-amber-700 transition disabled:bg-gray-400">
                    {isDownloading ? 'Downloading...' : 'Download PDF'}
                </button>
                <button onClick={handlePrint} className="px-3 py-2 text-sm md:px-4 md:py-2 bg-amber-500 text-white font-semibold rounded-lg hover:bg-amber-600 transition">
                    Print
                </button>
                 <button onClick={handleShare} className="px-3 py-2 text-sm md:px-4 md:py-2 bg-green-500 text-white font-semibold rounded-lg hover:bg-green-600 transition">
                    Share
                </button>
                 <button onClick={onRestart} className="px-3 py-2 text-sm md:px-4 md:py-2 bg-gray-500 text-white font-semibold rounded-lg hover:bg-gray-600 transition">
                    Start Over
                </button>
            </div>
        </div>

        <div className="pt-24 pb-16">
            <div className="w-full max-w-md mx-auto">
                <div className="bg-white/50 backdrop-blur-sm p-6 rounded-2xl shadow-lg border border-amber-200">
                    <PageDisplay page={story[currentPage]}/>
                </div>
                
                <div className="print:hidden flex justify-between items-center mt-6 px-2">
                    <button onClick={() => setCurrentPage(p => Math.max(0, p - 1))} disabled={currentPage === 0} className="px-4 py-2 bg-white/80 text-amber-800 font-semibold rounded-full shadow-md hover:bg-white disabled:opacity-50 transition">
                        Prev
                    </button>
                    <span className="text-amber-800 font-semibold">{currentPage + 1} / {story.length}</span>
                    <button onClick={() => setCurrentPage(p => Math.min(story.length - 1, p + 1))} disabled={currentPage === story.length - 1} className="px-4 py-2 bg-white/80 text-amber-800 font-semibold rounded-full shadow-md hover:bg-white disabled:opacity-50 transition">
                        Next
                    </button>
                </div>
            </div>
        </div>
        
        {/* Hidden container for PDF generation and printing */}
        <div ref={storybookRef} className="hidden print:block">
            {story.map(page => (
                <div key={page.page} className="pdf-page w-[8.27in] h-[11.69in] p-8 bg-amber-50 flex flex-col justify-center items-center print:break-after-page">
                    <div className="w-full max-w-xl mx-auto">
                        <div className="w-full aspect-square bg-amber-100 flex items-center justify-center overflow-hidden">
                            {page.imageUrl && <img src={`data:image/png;base64,${page.imageUrl}`} alt={`Illustration`} className="w-full h-full object-cover" />}
                        </div>
                        <p className="mt-6 text-center text-xl">{page.text}</p>
                    </div>
                </div>
            ))}
        </div>
    </div>
  );
};

export default StorybookView;