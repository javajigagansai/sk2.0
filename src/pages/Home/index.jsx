import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from '../../context/LanguageContext';
import { Button } from '../../components/ui/Button';
import { FaShieldAlt, FaHeartbeat, FaCar, FaUserShield, FaHandshake, FaAward, FaStar, FaTrophy } from 'react-icons/fa';
import { subscribeToCollection } from '../../services/firebaseService';

import { useRef } from 'react';

export const AnimatedCounter = ({ value, duration = 1.5 }) => {
  const [displayValue, setDisplayValue] = React.useState('');
  const elementRef = useRef(null);
  const animatedRef = useRef(false);

  useEffect(() => {
    const str = String(value);
    const match = str.match(/^([^0-9.-]*)([0-9,.-]+)(.*)$/);
    if (!match) {
      setDisplayValue(value);
      return;
    }
    
    const prefix = match[1];
    const numericString = match[2];
    const suffix = match[3];
    
    const cleanNumStr = numericString.replace(/,/g, '');
    const targetNum = parseFloat(cleanNumStr);
    
    if (isNaN(targetNum)) {
      setDisplayValue(value);
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      const entry = entries[0];
      if (entry.isIntersecting && !animatedRef.current) {
        animatedRef.current = true;
        let startTimestamp = null;
        const step = (timestamp) => {
          if (!startTimestamp) startTimestamp = timestamp;
          const progress = Math.min((timestamp - startTimestamp) / (duration * 1000), 1);
          const currentVal = progress * targetNum;
          
          let formattedVal = '';
          if (cleanNumStr.includes('.')) {
            const decimals = cleanNumStr.split('.')[1].length;
            formattedVal = currentVal.toFixed(decimals);
          } else {
            formattedVal = Math.floor(currentVal).toString();
          }
          
          if (value.includes(',')) {
            formattedVal = Math.floor(currentVal).toLocaleString('en-US');
          }
          
          setDisplayValue(`${prefix}${formattedVal}${suffix}`);
          
          if (progress < 1) {
            window.requestAnimationFrame(step);
          } else {
            setDisplayValue(value);
          }
        };
        window.requestAnimationFrame(step);
      }
    }, { threshold: 0.1 });

    if (elementRef.current) {
      observer.observe(elementRef.current);
    }

    return () => {
      observer.disconnect();
    };
  }, [value, duration]);

  return <span ref={elementRef}>{displayValue || value}</span>;
};

export const Home = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [monthlyInvest, setMonthlyInvest] = useState(5000);
  const [expectedReturn, setExpectedReturn] = useState(12);
  const [years, setYears] = useState(10);
  const [plans, setPlans] = useState([]);
  const marqueeRef = useRef(null);
  const trackRef = useRef(null);
  const offsetRef = useRef(0);
  const speedRef = useRef(0.6);
  const targetSpeedRef = useRef(0.6);
  const [isHovered, setIsHovered] = useState(false);

  const handleMouseMove = (e) => {
    if (!marqueeRef.current) return;
    const rect = marqueeRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const relativeX = e.clientX - centerX;
    const percent = relativeX / (rect.width / 2);
    targetSpeedRef.current = percent * 8;
  };

  useEffect(() => {
    let animationFrameId;
    const updateMarquee = () => {
      if (!trackRef.current) {
        animationFrameId = requestAnimationFrame(updateMarquee);
        return;
      }
      
      const lerpFactor = isHovered ? 0.08 : 0.05;
      const defaultSpeed = 0.6;
      const target = isHovered ? targetSpeedRef.current : defaultSpeed;
      speedRef.current = speedRef.current + (target - speedRef.current) * lerpFactor;
      
      offsetRef.current = offsetRef.current - speedRef.current;
      
      const trackWidth = trackRef.current.scrollWidth;
      const halfWidth = trackWidth / 2;
      
      if (offsetRef.current <= -halfWidth) {
        offsetRef.current += halfWidth;
      } else if (offsetRef.current > 0) {
        offsetRef.current -= halfWidth;
      }
      
      trackRef.current.style.transform = `translate3d(${offsetRef.current}px, 0, 0)`;
      animationFrameId = requestAnimationFrame(updateMarquee);
    };
    
    animationFrameId = requestAnimationFrame(updateMarquee);
    return () => cancelAnimationFrame(animationFrameId);
  }, [isHovered]);

  useEffect(() => {
    // Listen to plans in real-time and sort by displayOrder
    const unsubscribe = subscribeToCollection('plans', (data) => {
      const sorted = [...data].sort((a, b) => {
        const orderA = a.displayOrder !== undefined ? parseInt(a.displayOrder) : 999;
        const orderB = b.displayOrder !== undefined ? parseInt(b.displayOrder) : 999;
        return orderA - orderB;
      });
      setPlans(sorted);
    });
    return () => unsubscribe();
  }, []);

  const defaultPartners = [
    {
      name: 'Postal Office',
      type: 'Government / PLI',
      logo: '/logos/Postal Office.png',
      onlineLogo: '/logos/Postal Office.png',
      tag: 'INDIA POST TRUST',
      desc: 'Government of India postal life insurance with lowest premiums & maximum bonus rates.'
    },
    {
      name: 'Future Generali',
      type: 'General & Health',
      logo: '/logos/Future Generali.jpg',
      onlineLogo: '/logos/Future Generali.jpg',
      tag: 'FAST TRACK CLAIMS',
      desc: 'Global insurance expertise with instant digital policy issuance & hassle-free claim settlement.'
    },
    {
      name: 'Bajaj Allianz',
      type: 'General & Motor',
      logo: '/logos/bajaj_allianz.png',
      onlineLogo: 'https://logo.clearbit.com/bajajallianz.com',
      tag: 'GLOBAL ASSIST',
      desc: 'Worldwide emergency care, motor zero-dep, & personal accident cover.'
    },
    {
      name: 'Aditya Birla Sun Life',
      type: 'Life & Savings',
      logo: '/logos/Aditya Birla Sun Life.jpg',
      onlineLogo: '/logos/Aditya Birla Sun Life.jpg',
      tag: 'WEALTH SHIELD',
      desc: 'Flexible savings and market-linked returns to fulfill family goals & milestones.'
    },
    {
      name: 'Oriental Insurance',
      type: 'General & Property',
      logo: '/logos/oriental_insurance.png',
      onlineLogo: '/logos/oriental_insurance.png',
      tag: 'PUBLIC SECTOR TRUST',
      desc: 'Premier PSU insurer providing comprehensive home, fire, motor & commercial coverage.'
    },
    {
      name: 'Tata AIA Life',
      type: 'Life & Term',
      logo: '/logos/tata_aia.png',
      onlineLogo: 'https://logo.clearbit.com/tataaia.com',
      tag: 'HIGH PAYOUT',
      desc: 'Comprehensive protection with wealth creation & monthly pension options.'
    },
    {
      name: 'ICICI Prudential / Lombard',
      type: 'General & Life',
      logo: '/logos/icici_prudential.png',
      onlineLogo: 'https://logo.clearbit.com/icicipruamc.com',
      tag: 'INSTANT CLAIMS',
      desc: 'Bumper-to-bumper protection with instant digital policy issuance & claim status tracker.'
    },
    {
      name: 'HDFC Life',
      type: 'Life & Health',
      logo: '/logos/hdfc_life.png',
      onlineLogo: 'https://logo.clearbit.com/hdfclife.com',
      tag: '4X COVER SHIELD',
      desc: 'Guaranteed payout protection plans with digital onboarding services.'
    },
    {
      name: 'SBI Life Insurance',
      type: 'Life & ULIP',
      logo: '/logos/sbi_life.png',
      onlineLogo: 'https://logo.clearbit.com/sbilife.co.in',
      tag: 'SOVEREIGN BANK TRUST',
      desc: 'Trusted sovereign financial security backed by State Bank of India.'
    },
    {
      name: 'Niva Bupa Health',
      type: 'Health Care',
      logo: '/logos/niva_bupa.png',
      onlineLogo: 'https://logo.clearbit.com/nivabupa.com',
      tag: 'CRITICAL SHIELD',
      desc: 'Comprehensive medical coverage with direct hospital desk approval.'
    },
    {
      name: 'Allianz Care',
      type: 'Global Health',
      logo: '/logos/bajaj_allianz.png',
      onlineLogo: 'https://logo.clearbit.com/allianz.com',
      tag: 'WORLDWIDE COVER',
      desc: 'International travel & healthcare protection for global professionals.'
    },
    {
      name: 'Kotak Mahindra Life',
      type: 'Life & Retirement',
      logo: '/logos/Kotak Mahindra Life.jpg',
      onlineLogo: '/logos/Kotak Mahindra Life.jpg',
      tag: 'SMART RETIREMENT',
      desc: 'Guaranteed income plans for lifelong financial independence & security.'
    },
    {
      name: 'PNB MetLife',
      type: 'Life & Child',
      logo: '/logos/PNB MetLife.png',
      onlineLogo: '/logos/PNB MetLife.png',
      tag: 'CHILD FUTURE',
      desc: 'Tailored education and milestone security plans for growing children.'
    },
    {
      name: 'ManipalCigna Health',
      type: 'Health Care',
      logo: '/logos/ManipalCigna Health.png',
      onlineLogo: '/logos/ManipalCigna Health.png',
      tag: 'WELLNESS FIRST',
      desc: 'Restoration benefit and preventive healthcare checkups included.'
    },
    {
      name: 'Star Health Insurance',
      type: 'Health Care',
      logo: '/logos/star_health.png',
      onlineLogo: 'https://logo.clearbit.com/starhealth.in',
      tag: 'CASHLESS CARE',
      desc: '100% Cashless network with zero co-pay at 14,000+ top hospitals.'
    },
    {
      name: 'Max Life / Axis',
      type: 'Life & Term',
      logo: '/logos/axis_max.png',
      onlineLogo: '/logos/axis_max.png',
      tag: 'TOP CLAIM RATIO',
      desc: 'Industry leading 99.5% claim settlement ratio with swift payouts.'
    }
  ];

  const defaultTestimonials = [
    {
      quote: "I am grateful for the opportunity to complete my internship with this organization. During this internship, I gained valuable knowledge about the insurance industry, customer relationship management, and financial planning. The mentors and staff members were supportive and guided me throughout.",
      author: "Harini Harini",
      role: "1 review • a month ago"
    },
    {
      quote: "My internship at sk smart investment company was a valuable learning experience. I improved my communication skill, learned about insurance products and gained practical knowledge about the corporate work environment.",
      author: "Dhivya Kumaran",
      role: "1 review • a month ago"
    },
    {
      quote: "The mentors and staff members were supportive and guided me throughout the internship, which made the learning experience more comfortable and effective.",
      author: "Manimozhi E",
      role: "1 review • a month ago"
    }
  ];

  const [partnersList, setPartnersList] = useState(defaultPartners);
  const [testimonials, setTestimonials] = useState(defaultTestimonials);

  useEffect(() => {
    // Listen to partners in real-time
    const unsubscribePartners = subscribeToCollection('partners', (data) => {
      if (data && data.length > 0) {
        const merged = [...defaultPartners];
        data.forEach(dbPartner => {
          const idx = merged.findIndex(p => p.name.toLowerCase() === dbPartner.name.toLowerCase());
          if (idx !== -1) {
            merged[idx] = { ...merged[idx], ...dbPartner };
          } else {
            merged.push(dbPartner);
          }
        });
        setPartnersList(merged);
      } else {
        setPartnersList(defaultPartners);
      }
    });
    // Listen to testimonials in real-time
    const unsubscribeTestimonials = subscribeToCollection('testimonials', (data) => {
      if (data && data.length > 0) {
        const mapped = data.map(t => ({
          quote: t.text || t.quote || '',
          author: t.name || t.author || '',
          role: t.role || ''
        }));
        setTestimonials(mapped);
      }
    });
    return () => {
      unsubscribePartners();
      unsubscribeTestimonials();
    };
  }, []);

  const handleImageError = (e, b) => {
    if (e.target.src.includes('clearbit')) {
      e.target.src = b.logo;
    } else {
      e.target.style.display = 'none';
      e.target.nextSibling.style.display = 'block';
    }
  };

  const stats = [
    { number: '98.7%', label: t('claims_rate'), icon: FaShieldAlt },
    { number: '₹420M+', label: t('claims_disbursed'), icon: FaHandshake },
    { number: '150,000+', label: t('clients_protected'), icon: FaUserShield },
    { number: '4.9 / 5', label: t('avg_rating'), icon: FaAward }
  ];

  const values = [
    {
      title: 'Digital-First Simplicity',
      description: 'Scans, quotes, and payouts managed seamlessly via client portals with instant status tracker feeds.',
      icon: FaUserShield
    },
    {
      title: 'Underwriting Integrity',
      description: 'Transparent calculators reflecting genuine actuarial risk tables with zero surprise charges.',
      icon: FaHandshake
    },
    {
      title: 'Award-Winning Underwriting',
      description: 'Highly commended boutique operations recognized globally for custom risk modeling options.',
      icon: FaAward
    }
  ];

  return (
    <div className="relative bg-[#0b0e14] sm:bg-transparent -mt-[80px] sm:mt-0 pt-[80px] sm:pt-0">
      {/* Desktop Parallax Placeholder */}
      <div className="hidden sm:block relative w-full h-screen" />

      {/* Hero Video - In-flow on mobile (aspect-video), Fixed on desktop (h-screen) */}
      <video 
        className="w-full aspect-video object-contain sm:object-cover sm:fixed sm:top-0 sm:left-0 sm:w-full sm:h-screen sm:-z-20 pointer-events-none" 
        autoPlay 
        loop 
        muted 
        playsInline
      >
        <source src="/hero_background.mp4" type="video/mp4" />
      </video>

      {/* Counters Stats Strip - Sits completely flush against the video placeholder */}
      <section className="w-full bg-[#0b0e14] py-12 relative z-20 shadow-2xl border-t border-[#0b0e14]">
        <div className="max-w-7xl mx-auto px-4 space-y-8">
          <div className="text-center space-y-4 pt-4">
             <span className="text-xs font-bold text-gold-500 uppercase tracking-widest">
               Excellence by the numbers
             </span>
             <h2 className="text-3xl sm:text-4xl font-serif text-white">
               Our Legacy of Protection & Growth
             </h2>
             <p className="text-slate-400 text-sm max-w-2xl mx-auto">
               Every statistic represents real families protected, claims successfully settled, and uncompromising service standards.
             </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {stats.map((stat, idx) => {
              const Icon = stat.icon;
              return (
                <div 
                  key={idx} 
                  className="bg-[#13161f] hover:bg-white group rounded-2xl p-8 flex flex-col items-start justify-center border border-white/5 hover:border-slate-200 shadow-2xl hover:-translate-y-2 hover:shadow-[0_20px_40px_rgba(0,0,0,0.1)] transition-all duration-300"
                >
                  <div className="w-10 h-10 rounded-xl bg-navy-900/50 group-hover:bg-gold-500/10 flex items-center justify-center text-gold-500 mb-6 border border-white/5 group-hover:border-gold-500/20 transition-colors">
                    <Icon className="text-lg" />
                  </div>
                  <h3 className="text-3xl sm:text-4xl font-serif font-black text-white group-hover:text-navy-950 transition-colors mb-2">
                    <AnimatedCounter value={stat.number} />
                  </h3>
                  <p className="text-[10px] sm:text-xs text-slate-400 group-hover:text-slate-500 font-bold uppercase tracking-wider transition-colors mb-2">
                    {stat.label}
                  </p>
                  <p className="text-xs text-slate-500 group-hover:text-slate-600 transition-colors leading-relaxed">
                    {idx === 0 && "Industry-leading successful claim settlement ratio."}
                    {idx === 1 && "Total financial value of claims honored seamlessly."}
                    {idx === 2 && "Families and businesses trusting us with their future."}
                    {idx === 3 && "Consistent rating for our uncompromising service."}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Parallax Content Overlay Wrap - Rest of the content */}
      <div className="relative bg-slate-50 dark:bg-navy-950 z-10 pt-12 pb-0 space-y-12 border-t border-slate-200/50 dark:border-white/5 shadow-[0_-20px_50px_rgba(0,0,0,0.1)] dark:shadow-[0_-20px_50px_rgba(0,0,0,0.4)]">
      
      {/* Educational Section: What is Insurance & Types */}
      <section className="max-w-7xl mx-auto px-4 py-4 text-left space-y-6">
        <div className="text-center space-y-2">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-navy-950 dark:text-white">
            {t('what_is_ins_title')}
          </h2>
          <p className="text-xs text-slate-500 max-w-xl mx-auto">
            {t('what_is_ins_desc')}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="glass-panel rounded-2xl p-5 border border-slate-200/40 dark:border-white/5 space-y-3 hover:bg-[#0b0e14] group transition-colors duration-300 cursor-pointer">
            <div className="p-3 bg-navy-500/10 text-navy-950 dark:text-white rounded-xl inline-block group-hover:bg-gold-500/20 transition-colors">
              <FaShieldAlt className="text-xl text-gold-500" />
            </div>
            <h3 className="text-xs font-bold text-navy-950 dark:text-white uppercase tracking-wider group-hover:text-white transition-colors">{t('card_1_title')}</h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed group-hover:text-slate-400 transition-colors">
              {t('card_1_desc')}
            </p>
          </div>

          <div className="glass-panel rounded-2xl p-5 border border-slate-200/40 dark:border-white/5 space-y-3 hover:bg-[#0b0e14] group transition-colors duration-300 cursor-pointer">
            <div className="p-3 bg-navy-500/10 text-navy-950 dark:text-white rounded-xl inline-block group-hover:bg-gold-500/20 transition-colors">
              <FaHeartbeat className="text-xl text-gold-500" />
            </div>
            <h3 className="text-xs font-bold text-navy-950 dark:text-white uppercase tracking-wider group-hover:text-white transition-colors">{t('card_2_title')}</h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed group-hover:text-slate-400 transition-colors">
              {t('card_2_desc')}
            </p>
          </div>

          <div className="glass-panel rounded-2xl p-5 border border-slate-200/40 dark:border-white/5 space-y-3 hover:bg-[#0b0e14] group transition-colors duration-300 cursor-pointer">
            <div className="p-3 bg-navy-500/10 text-navy-950 dark:text-white rounded-xl inline-block group-hover:bg-gold-500/20 transition-colors">
              <FaUserShield className="text-xl text-gold-500" />
            </div>
            <h3 className="text-xs font-bold text-navy-950 dark:text-white uppercase tracking-wider group-hover:text-white transition-colors">{t('card_3_title')}</h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed group-hover:text-slate-400 transition-colors">
              {t('card_3_desc')}
            </p>
          </div>

          <div className="glass-panel rounded-2xl p-5 border border-slate-200/40 dark:border-white/5 space-y-3 hover:bg-[#0b0e14] group transition-colors duration-300 cursor-pointer">
            <div className="p-3 bg-navy-500/10 text-navy-950 dark:text-white rounded-xl inline-block group-hover:bg-gold-500/20 transition-colors">
              <FaCar className="text-xl text-gold-500" />
            </div>
            <h3 className="text-xs font-bold text-navy-950 dark:text-white uppercase tracking-wider group-hover:text-white transition-colors">{t('card_4_title')}</h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed group-hover:text-slate-400 transition-colors">
              {t('card_4_desc')}
            </p>
          </div>
        </div>
      </section>

      {/* Connected Partner Insurers Marquee Section */}
      <section className="relative w-full overflow-hidden py-6 bg-slate-150/40 dark:bg-navy-900/35 border-y border-slate-200 dark:border-white/5 select-none">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(216,75,0,0.03),transparent)] pointer-events-none" />
        
        <div className="max-w-7xl mx-auto px-4 mb-8 text-center">
          <span className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-gold-600 dark:text-gold-400 bg-gold-500/10 rounded-full border border-gold-500/20">
            Connected Insurers
          </span>
          <h3 className="text-2xl font-black text-navy-950 dark:text-white mt-2">
            Our 16 Partner Networks
          </h3>
          <p className="text-slate-500 dark:text-slate-400 text-xs mt-1.5 font-medium">
            Hover directly over the logos box to control speed & direction dynamically
          </p>
        </div>

        <div 
          ref={marqueeRef}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => {
            setIsHovered(false);
          }}
          onMouseMove={handleMouseMove}
          className="flex overflow-hidden cursor-ew-resize py-4 bg-slate-100/30 dark:bg-navy-950/20 border-y border-slate-200/50 dark:border-white/5"
        >
          <div 
            ref={trackRef}
            className="flex space-x-8 py-2 will-change-transform"
            style={{ transform: 'translate3d(0, 0, 0)' }}
          >
            {/* First loop of 16 partners */}
            {partnersList.map((partner, idx) => (
              <div 
                key={`p1-${idx}`} 
                className="flex items-center space-x-4 bg-white dark:bg-navy-950 px-6 py-4.5 rounded-3xl border border-slate-200/70 dark:border-white/5 hover:border-gold-500/40 hover:shadow-[0_15px_30px_rgba(216,75,0,0.15)] dark:hover:shadow-[0_15px_30px_rgba(216,75,0,0.3)] transition-all duration-300 transform hover:scale-[1.08] hover:-translate-y-1.5 shrink-0 cursor-pointer shadow-sm group"
              >
                <div className="w-32 h-14 flex items-center justify-center bg-white p-2 rounded-2xl shrink-0 shadow-inner border border-slate-100">
                  <img 
                    src={partner.logo} 
                    alt={partner.name} 
                    className="max-w-full max-h-full object-contain filter group-hover:scale-105 transition-transform" 
                    onError={(e) => handleImageError(e, partner)}
                  />
                </div>
                <div className="text-left space-y-1">
                  <h4 className="text-xs font-black text-navy-950 dark:text-white leading-none">{partner.name}</h4>
                  <p className="text-[10px] text-gold-600 dark:text-gold-400 font-bold tracking-wider">{partner.tag}</p>
                </div>
              </div>
            ))}
            {/* Second loop of 16 partners for seamless marquee */}
            {partnersList.map((partner, idx) => (
              <div 
                key={`p2-${idx}`} 
                className="flex items-center space-x-4 bg-white dark:bg-navy-950 px-6 py-4.5 rounded-3xl border border-slate-200/70 dark:border-white/5 hover:border-gold-500/40 hover:shadow-[0_15px_30px_rgba(216,75,0,0.15)] dark:hover:shadow-[0_15px_30px_rgba(216,75,0,0.3)] transition-all duration-300 transform hover:scale-[1.08] hover:-translate-y-1.5 shrink-0 cursor-pointer shadow-sm group"
              >
                <div className="w-32 h-14 flex items-center justify-center bg-white p-2 rounded-2xl shrink-0 shadow-inner border border-slate-100">
                  <img 
                    src={partner.logo} 
                    alt={partner.name} 
                    className="max-w-full max-h-full object-contain filter group-hover:scale-105 transition-transform" 
                    onError={(e) => handleImageError(e, partner)}
                  />
                </div>
                <div className="text-left space-y-1">
                  <h4 className="text-xs font-black text-navy-950 dark:text-white leading-none">{partner.name}</h4>
                  <p className="text-[10px] text-gold-600 dark:text-gold-400 font-bold tracking-wider">{partner.tag}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Trust Values Section */}
      <section className="w-full bg-[#0b0e14] py-10 border-t border-white/5 shadow-2xl relative z-10">
        <div className="max-w-7xl mx-auto px-4 space-y-8">
          <div className="text-center space-y-4">
            <h2 className="text-3xl sm:text-4xl font-serif text-white mt-2">
              Why SK Smart is Chosen by Global Executives
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {values.map((val, idx) => {
              const Icon = val.icon;
              return (
                <div
                  key={idx}
                  className="relative bg-[#13161f] hover:bg-white group rounded-2xl pt-10 px-8 pb-8 mt-6 text-left space-y-4 hover:-translate-y-2 hover:shadow-[0_20px_40px_rgba(0,0,0,0.1)] transition-all duration-300 border border-white/5 hover:border-slate-200 shadow-2xl"
                >
                  <div className="absolute -top-6 left-8 w-12 h-12 bg-[#1a1f2e] group-hover:bg-gold-500/10 text-gold-500 flex items-center justify-center rounded-xl group-hover:scale-110 group-hover:rotate-3 transition-all duration-300 border border-gold-500/20 shadow-lg">
                    <Icon className="text-xl" />
                  </div>
                  <h3 className="text-xl font-serif font-black text-white group-hover:text-navy-950 transition-colors">
                    {val.title}
                  </h3>
                  <p className="text-xs text-slate-400 group-hover:text-slate-600 transition-colors leading-relaxed">
                    {val.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>


      {/* Testimonials Strip */}
      <section className="bg-slate-100 dark:bg-navy-950 py-10 text-navy-950 dark:text-white border-y border-slate-200 dark:border-white/5">
        <div className="max-w-7xl mx-auto px-4 space-y-8">
          <div className="text-center space-y-3">
            <span className="text-xs font-bold text-gold-500 dark:text-gold-400 uppercase tracking-widest">Reviews</span>
            <h2 className="text-2xl sm:text-3xl font-bold">{t('reviews_title')}</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
              {t('reviews_subtitle')}
            </p>
            <div className="flex justify-center space-x-1 pt-1 text-gold-400 text-sm">
              <FaStar /><FaStar /><FaStar /><FaStar /><FaStar />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((t, idx) => (
              <div key={idx} className="bg-white dark:bg-navy-900/60 border border-slate-200 dark:border-white/5 hover:border-gold-500/50 rounded-2xl p-6 text-left space-y-4 flex flex-col justify-between shadow-sm hover:shadow-[0_10px_30px_rgba(216,75,0,0.2)] transition-all duration-300 group hover:bg-gradient-to-br hover:from-[#0b0e14] hover:via-navy-900 hover:to-orange-600 cursor-pointer">
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed italic group-hover:text-white transition-colors duration-300">
                  "{t.quote}"
                </p>
                <div className="pt-2 border-t border-slate-100 dark:border-white/5 group-hover:border-white/20 transition-colors duration-300">
                  <h4 className="text-xs font-bold text-navy-950 dark:text-white group-hover:text-white transition-colors duration-300">{t.author}</h4>
                  <p className="text-[10px] text-slate-500 group-hover:text-slate-200 mt-1 transition-colors duration-300">{t.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
      </div>
    </div>
  );
};
export default Home;
