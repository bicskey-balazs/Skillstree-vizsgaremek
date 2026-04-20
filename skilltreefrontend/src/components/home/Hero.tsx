import React from 'react'

export default function Hero() {
  return (
    <section 
  className="relative w-full min-h-[600px] flex flex-col items-center justify-center overflow-hidden bg-[#0a0f1d]" 
  style={{
    WebkitMaskImage: `linear-gradient(black, black), url('data:image/svg+xml;utf8,<svg viewBox="0 0 1200 120" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg"><path d="M0,0 L1200,0 L1200,80 C1120,60 960,100 600,80 C240,60 80,100 0,120 Z" fill="black"/></svg>')`,
    WebkitMaskSize: '100% calc(100% - 50px), 100% 50px', 
    WebkitMaskPosition: 'top center, bottom center',
    WebkitMaskRepeat: 'no-repeat, no-repeat',
    

    maskImage: `linear-gradient(black, black), url('data:image/svg+xml;utf8,<svg viewBox="0 0 1200 120" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg"><path d="M0,0 L1200,0 L1200,80 C1120,60 960,100 600,80 C240,60 80,100 0,120 Z" fill="black"/></svg>')`,
    maskSize: '100% calc(100% - 50px), 100% 50px',
    maskPosition: 'top center, bottom center',
    maskRepeat: 'no-repeat, no-repeat',
  }}
>
  

  <div className="absolute inset-0 bg-grid-pattern opacity-40 " />


  <div className="absolute top-1/4 -left-20 w-96 h-96 bg-emerald-300/10 blur-[80px] rounded-full animate-float" />
  

  <div className="absolute bottom-1/4 -right-20 w-125 h-125 bg-emerald-400/10 blur-[80px] rounded-full animate-float [animation-delay:2s]" />
  <div className="absolute bottom-1/4 -right-auto w-150 h-150 bg-emerald-400/20 blur-[80px] rounded-full animate-float [animation-delay:2s]" />

  <div className="relative z-10 text-center px-4">
    <h1 className="text-5xl md:text-7xl font-bold text-white mb-6 tracking-tight">
      Find Your Community
    </h1>

    <p className="max-w-2xl mx-auto text-lg md:text-xl text-gray-400 leading-relaxed">
      Discover and connect with thousands of like minded individuals <br className="hidden md:block" />
        across various communities
    </p>

    <div className="w-36 h-1 bg-linear-to-r from-transparent via-emerald-600 to-transparent mx-auto mt-12 opacity-50" />
  </div>

 

</section>
  )
}
