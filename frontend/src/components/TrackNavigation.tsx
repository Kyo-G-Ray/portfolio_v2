import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Search, Home, User, Briefcase, Code, Palette, Star, DollarSign, MessageCircle, Mail } from 'lucide-react';



export function TrackNavigation({ activeSection, sectionOrder }: {
  activeSection: string;
  sectionOrder: readonly string[];
}) {
  const [viewport,setViewport] = useState({width:window.innerWidth,height:window.innerHeight});
  useEffect(()=>{
    const resize=()=>setViewport({width:window.innerWidth,height:window.innerHeight});
    window.addEventListener('resize',resize);
    return ()=>window.removeEventListener('resize',resize);
  },[]);

  const navItems = [
    { title:'home', href: '#hero', label: 'Home', id: 'hero', icon: <Home className="w-4 h-4" />, color: 'from-blue-400 to-blue-600' },
    { title:'about', href: '#about', label: 'About', id: 'about', icon: <User className="w-4 h-4" />, color: 'from-emerald-400 to-emerald-600' },
    { title:'exp', href: '#experience', label: 'Experience', id: 'experience', icon: <Briefcase className="w-4 h-4" />, color: 'from-purple-400 to-purple-600' },
    { title:'serv', href: '#services', label: 'Services', id: 'services', icon: <Code className="w-4 h-4" />, color: 'from-orange-400 to-orange-600' },
    { title:'skill', href: '#skills', label: 'Skills', id: 'skills', icon: <Palette className="w-4 h-4" />, color: 'from-pink-400 to-pink-600' },
    { title:'work', href: '#works', label: 'Works', id: 'works', icon: <Star className="w-4 h-4" />, color: 'from-cyan-400 to-cyan-600' },
    { title:'voice', href: '#testimonials', label: 'testimonials', id: 'testimonials', icon: <DollarSign className="w-4 h-4" />, color: 'from-yellow-400 to-yellow-600' },
    { title:'chat', href: '#contact', label: 'Contact', id: 'contact', icon: <Mail className="w-4 h-4" />, color: 'from-red-400 to-red-600' },
  ];

  const current = Math.max(0,sectionOrder.indexOf(activeSection));
  const magnifierX = viewport.width - (viewport.width<640 ? 32 : 80);
  const magnifierY = viewport.width<640 ? 38 : 60;
  const getItemPosition = (index: number, isActive: boolean) => {
    const position = sectionOrder.indexOf(navItems[index].id);
    const itemProgress = .7 + (position-current)*.66/(sectionOrder.length-1);
    if (itemProgress <= 0.7) {
      // Horizontal movement across top
      const horizontalProgress = itemProgress / 0.7;
      return {
        x: 22 + (magnifierX - 22) * horizontalProgress,
        y: magnifierY,
        scale: isActive ? 1.3 : 1,
        opacity: 1
      };
    } else {
      // Vertical movement down from magnifier
      const verticalProgress = (itemProgress - 0.7) / 0.8;
      return {
        x: magnifierX,
        y: magnifierY + (viewport.height - magnifierY - 50) * verticalProgress,
        scale: isActive ? 1.3 : 1,
        opacity: Math.max(0.3, 1 - verticalProgress * 0.7)
      };
    }
  };

  return (
    <>
      {/* Magnifying Glass Focus Zone */}
      <motion.div
        className="track-lens fixed z-50 -top-20 -right-20 pointer-events-none"
        animate={{
          scale: [1, 1.05, 1],
          rotate: [0, 5, -5, 0]
        }}
        transition={{
          scale: { duration: 3, repeat: Infinity, ease: "easeInOut" },
          rotate: { duration: 6, repeat: Infinity, ease: "easeInOut" }
        }}
      >
        <div className="relative">
          {/* Outer Glass Ring */}
          <motion.div
            className="w-56 h-56 rounded-full flex items-center justify-center"
            style={{
              background: 'linear-gradient(135deg, rgba(255,255,255,0.15) 0%, rgba(255,255,255,0.05) 50%, rgba(255,255,255,0.1) 100%)',
              border: '2px solid rgba(255,255,255,0.25)',
              boxShadow: '0 12px 40px rgba(255,255,255,0.1), inset 0 2px 0 rgba(255,255,255,0.3), inset 0 -2px 0 rgba(0,0,0,0.1)'
            }}
            animate={{
              boxShadow: [
                '0 12px 40px rgba(255,255,255,0.1), inset 0 2px 0 rgba(255,255,255,0.3)',
                '0 16px 50px rgba(255,255,255,0.2), inset 0 2px 0 rgba(255,255,255,0.4)',
                '0 12px 40px rgba(255,255,255,0.1), inset 0 2px 0 rgba(255,255,255,0.3)'
              ]
            }}
            transition={{
              duration: 50,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          >
            {/* Search Icon */}
            {/* <motion.div
              animate={{ 
                rotate: [0, -10, 10, 0],
                scale: [1, 1.1, 1]
              }}
              transition={{
                rotate: { duration: 4, repeat: Infinity, ease: "easeInOut" },
                scale: { duration: 2, repeat: Infinity, ease: "easeInOut" }
              }}
            >
              <Search className="w-8 h-8 text-white/90 drop-shadow-lg" />
            </motion.div> */}
          </motion.div>

          {/* Pulse Rings */}
          {[1, 2, 3].map((i) => (
            <motion.div
              key={i}
              className="absolute inset-0 rounded-full border border-white/20"
              animate={{
                scale: [1, 1.5 + i * 0.2],
                opacity: [0.6, 0]
              }}
              transition={{
                duration: 3,
                repeat: Infinity,
                delay: i * 0.5,
                ease: "easeOut"
              }}
            />
          ))}

          {/* Focus Beam */}
          <motion.div
            className="absolute inset-0 rounded-full"
            style={{
              background: 'radial-gradient(circle, rgba(255,255,255,0.1) 0%, transparent 70%)'
            }}
            animate={{
              scale: [1, 1.3, 1],
              opacity: [0.5, 0.8, 0.5]
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          />
        </div>
      </motion.div>

      {/* Track Path Visualization */}
      <div className="fixed inset-0 z-10 pointer-events-none">
        <svg className="w-full h-full opacity-10">
          <defs>
            <linearGradient id="trackGradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" style={{ stopColor: 'rgba(255,255,255,0.5)' }} />
              <stop offset="70%" style={{ stopColor: 'rgba(255,255,255,0.8)' }} />
              <stop offset="100%" style={{ stopColor: 'rgba(255,255,255,0.3)' }} />
            </linearGradient>
          </defs>
          
          <line
            x1={60}
            y1={magnifierY}
            x2={magnifierX}
            y2={magnifierY}
            stroke="url(#trackGradient)"
            strokeWidth="2"
            strokeDasharray="10,5"
          />
          
          <line
            x1={magnifierX}
            y1={magnifierY}
            x2={magnifierX}
            y2={viewport.height-50}
            stroke="url(#trackGradient)"
            strokeWidth="2"
            strokeDasharray="10,5"
          />
        </svg>
      </div>

      {/* Navigation Items */}
      <div className="fixed inset-0 z-40 pointer-events-none">
        {navItems.map((item, index) => {
          const isActive = activeSection === item.id;
          const position = getItemPosition(index, isActive);
          
          return (
            <motion.div
              key={item.id}
              className="absolute pointer-events-auto"
              animate={{
                x: position.x - 16,
                y: position.y - 25,
                scale: position.scale,
                opacity: position.opacity
              }}
              transition={{
                type: "spring",
                stiffness: 80,
                damping: 20,
                duration: 0.6
              }}
            >
              <motion.a
                href={item.href}
                aria-label={item.label} aria-current={isActive ? "location" : undefined}
                className="track-link relative block w-12 h-12 group"
                whileHover={{ scale: 1.2 }}
                whileTap={{ scale: 0.9 }}
              >
                {/* Glass Background */}
                <motion.div
                  className="absolute inset-0 rounded-full"
                  style={{
                    background: isActive 
                      ? 'linear-gradient(135deg, rgba(255,255,255,0.3) 0%, rgba(255,255,255,0.1) 50%, rgba(255,255,255,0.2) 100%)'
                      : 'linear-gradient(135deg, rgba(255,255,255,0.15) 0%, rgba(255,255,255,0.05) 50%, rgba(255,255,255,0.1) 100%)',
                    backdropFilter: 'blur(20px)',
                    border: isActive 
                      ? '2px solid rgba(255,255,255,0.4)' 
                      : '1px solid rgba(255,255,255,0.2)',
                    boxShadow: isActive
                      ? '0 8px 32px rgba(255,255,255,0.15), inset 0 1px 0 rgba(255,255,255,0.4)'
                      : '0 4px 16px rgba(255,255,255,0.1), inset 0 1px 0 rgba(255,255,255,0.2)'
                  }}
                  animate={{
                    boxShadow: isActive
                      ? [
                          '0 8px 32px rgba(255,255,255,0.15), inset 0 1px 0 rgba(255,255,255,0.4)',
                          '0 12px 40px rgba(255,255,255,0.25), inset 0 1px 0 rgba(255,255,255,0.5)',
                          '0 8px 32px rgba(255,255,255,0.15), inset 0 1px 0 rgba(255,255,255,0.4)'
                        ]
                      : undefined
                  }}
                  transition={{
                    duration: 2,
                    repeat: isActive ? Infinity : 0,
                    ease: "easeInOut"
                  }}
                />

                {/* Icon */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <motion.div
                    className={`bg-gradient-to-r ${item.color} bg-clip-text text-transparent drop-shadow-sm`}
                    animate={{
                      filter: isActive ? 'brightness(1.5) drop-shadow(0 0 8px rgba(255,255,255,0.5))' : 'brightness(1)'
                    }}
                  >
                    {item.title}
                    {/* {item.icon} */}
                  </motion.div>
                </div>

                {/* Active Ring */}
                {isActive && (
                  <motion.div
                    className="absolute inset-0 rounded-full border-2 border-white/50"
                    animate={{
                      scale: [1, 1.2, 1],
                      opacity: [0.8, 0.4, 0.8]
                    }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      ease: "easeInOut"
                    }}
                  />
                )}

                {/* Tooltip */}
                <motion.div
                  className="absolute -bottom-12 left-1/2 transform -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none"
                  initial={{ opacity: 0, y: -10 }}
                  whileHover={{ opacity: 1, y: 0 }}
                >
                  <div
                    className="px-3 py-1 rounded-lg text-xs text-white whitespace-nowrap"
                    style={{
                      background: 'rgba(0,0,0,0.8)',
                      backdropFilter: 'blur(10px)',
                      border: '1px solid rgba(255,255,255,0.2)'
                    }}
                  >
                    {item.label}
                  </div>
                </motion.div>
              </motion.a>
            </motion.div>
          );
        })}
      </div>

    </>
  );
}