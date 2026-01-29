
import React, { useState } from 'react';

interface VideoLink {
  id: string;
  title: string;
  youtubeUrl: string;
  thumbnail: string;
}

const PREDEFINED_VIDEOS: VideoLink[] = [
  {
    id: '5h49tjxB_MA',
    title: 'JAK MANUFAKTURA TOREBEK USPRAWNIŁA PROCESY PRODUKCYJNE i MAGAZYNOWE',
    youtubeUrl: 'https://www.youtube.com/watch?v=5h49tjxB_MA',
    thumbnail: 'https://img.youtube.com/vi/5h49tjxB_MA/maxresdefault.jpg'
  },
  {
    id: '3anuRyWmyY8',
    title: 'JAK FIRMA KONOPKA ŚRUBY USPRAWNIŁA PRODUKCJĘ I MAGAZYN',
    youtubeUrl: 'https://www.youtube.com/watch?v=3anuRyWmyY8',
    thumbnail: 'https://img.youtube.com/vi/3anuRyWmyY8/maxresdefault.jpg'
  },
  {
    id: 'EmDG-flgsuI',
    title: 'Jak zwiększyć produkcję o 100% bez zatrudniania nowych pracowników',
    youtubeUrl: 'https://www.youtube.com/watch?v=EmDG-flgsuI',
    thumbnail: 'https://img.youtube.com/vi/EmDG-flgsuI/maxresdefault.jpg'
  },
  {
    id: 'bleXOkR3R1M',
    title: 'AUTOMATYZACJA PRODUKCJI I MAGAZYNU w FIRMIE PRIMARIO GRANDE',
    youtubeUrl: 'https://www.youtube.com/watch?v=bleXOkR3R1M',
    thumbnail: 'https://img.youtube.com/vi/bleXOkR3R1M/maxresdefault.jpg'
  }
];

export const CaseStudySection: React.FC = () => {
  const [selectedVideo, setSelectedVideo] = useState<VideoLink>(PREDEFINED_VIDEOS[0]);

  const handleOpenVideo = () => {
    window.open(selectedVideo.youtubeUrl, '_blank');
  };

  return (
    <div className="bg-amber-50 rounded-[2rem] shadow-xl border-4 border-amber-100 flex flex-col h-full overflow-hidden">
      <div className="bg-amber-100/50 px-8 py-4 border-b-2 border-amber-200/50 flex justify-between items-center rounded-t-[2rem]">
        <h2 className="font-black text-amber-900 flex items-center gap-3 text-lg uppercase tracking-widest">
          <i className="fa-solid fa-play-circle text-amber-600 text-xl"></i>
          Case Study - Optimakers
        </h2>
        <span className="text-[10px] font-black text-white bg-amber-600 px-3 py-1 rounded-full uppercase">Historie Sukcesu</span>
      </div>

      <div className="p-6 flex flex-col gap-6">
        {/* Clickable Large Thumbnail instead of Iframe */}
        <div 
          onClick={handleOpenVideo}
          className="group relative aspect-video rounded-3xl overflow-hidden bg-slate-900 border-4 border-white shadow-2xl cursor-pointer"
        >
          <img 
            src={selectedVideo.thumbnail} 
            alt={selectedVideo.title}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 opacity-80 group-hover:opacity-100"
            onError={(e) => {
              (e.target as HTMLImageElement).src = `https://img.youtube.com/vi/${selectedVideo.id}/hqdefault.jpg`;
            }}
          />
          {/* Play Button Overlay */}
          <div className="absolute inset-0 flex items-center justify-center bg-black/20 group-hover:bg-black/0 transition-colors">
            <div className="w-20 h-20 rounded-full bg-amber-600 text-white flex items-center justify-center shadow-2xl group-hover:scale-110 transition-transform border-4 border-white/20">
              <i className="fa-solid fa-play text-3xl ml-1"></i>
            </div>
          </div>
          {/* Bottom Title Bar Overlay */}
          <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-black/80 to-transparent">
             <p className="text-white font-black text-sm leading-tight drop-shadow-md">
                {selectedVideo.title}
             </p>
             <p className="text-amber-400 text-[10px] font-black uppercase tracking-widest mt-1">
                Kliknij, aby obejrzeć na YouTube <i className="fa-solid fa-external-link ml-1"></i>
             </p>
          </div>
        </div>

        {/* Video Selector List */}
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between px-1">
            <label className="text-[10px] font-black text-amber-600/60 uppercase tracking-widest">
              Wybierz historię wdrożenia:
            </label>
          </div>
          
          <div className="flex flex-col gap-3">
            {PREDEFINED_VIDEOS.map((video) => (
              <button
                key={video.id}
                onClick={() => setSelectedVideo(video)}
                className={`group flex items-center gap-4 p-4 rounded-3xl border-2 transition-all text-left ${
                  selectedVideo.id === video.id 
                    ? 'bg-white border-amber-400 shadow-lg scale-[1.02]' 
                    : 'bg-white/50 border-white hover:border-amber-200 hover:bg-white'
                }`}
              >
                <div className="relative w-32 h-20 rounded-2xl overflow-hidden shrink-0 shadow-md border-2 border-white">
                  <img 
                    src={video.thumbnail} 
                    alt={video.title} 
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" 
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = `https://img.youtube.com/vi/${video.id}/hqdefault.jpg`;
                    }}
                  />
                  <div className={`absolute inset-0 bg-amber-900/10 group-hover:bg-transparent transition-colors`}></div>
                  <div className={`absolute inset-0 flex items-center justify-center transition-opacity ${selectedVideo.id === video.id ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}>
                    <div className="w-8 h-8 rounded-full bg-amber-600 text-white flex items-center justify-center shadow-lg">
                      <i className="fa-solid fa-play text-[10px]"></i>
                    </div>
                  </div>
                </div>
                <div className="flex flex-col gap-1 pr-2">
                  <h4 className={`text-xs font-black leading-snug tracking-tight line-clamp-3 ${selectedVideo.id === video.id ? 'text-amber-800' : 'text-slate-900 group-hover:text-amber-600'}`}>
                    {video.title}
                  </h4>
                  <div className="flex items-center gap-2">
                    <span className="text-[9px] text-amber-500 font-bold uppercase tracking-widest">
                      <i className="fa-brands fa-youtube mr-1 text-rose-500"></i> YouTube
                    </span>
                    {selectedVideo.id === video.id && (
                      <span className="text-[9px] text-emerald-500 font-black uppercase animate-pulse">Wybrane</span>
                    )}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
      
      <div className="p-6 bg-amber-100/30 border-t border-amber-100 mt-auto">
         <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-amber-600 text-white flex items-center justify-center shadow-sm">
              <i className="fa-solid fa-video text-xs"></i>
            </div>
            <p className="text-[10px] text-amber-900 font-bold leading-relaxed">
              Kliknij w podgląd, aby otworzyć pełną wersję wideo w nowej karcie.
            </p>
         </div>
      </div>
    </div>
  );
};
