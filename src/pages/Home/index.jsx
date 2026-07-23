import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from '../../context/LanguageContext';
import { Button } from '../../components/ui/Button';
import { FaShieldAlt, FaHeartbeat, FaCar, FaUserShield, FaHandshake, FaAward, FaStar, FaTrophy } from 'react-icons/fa';
import { subscribeToCollection } from '../../services/firebaseService';

import { useRef } from 'react';

const AnimatedCounter = ({ value, duration = 1.5 }) => {
  const [displayValue, setDisplayValue] = React.useState('');
  const elementRef = useRef(null);
  const animatedRef = useRef(false);

  useEffect(() => {
    let prefix = '';
    let suffix = '';
    let numericString = '';
    
    const str = String(value);
    
    if (str.startsWith('₹')) {
      prefix = '₹';
      numericString = str.substring(1);
    } else {
      numericString = str;
    }
    
    if (numericString.endsWith('M+')) {
      suffix = 'M+';
      numericString = numericString.substring(0, numericString.length - 2);
    } else if (numericString.endsWith('%')) {
      suffix = '%';
      numericString = numericString.substring(0, numericString.length - 1);
    } else if (numericString.endsWith('+')) {
      suffix = '+';
      numericString = numericString.substring(0, numericString.length - 1);
    } else if (numericString.includes(' / ')) {
      const parts = numericString.split(' / ');
      numericString = parts[0];
      suffix = ' / ' + parts[1];
    }
    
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
  const [partnerFilter, setPartnerFilter] = useState('ALL');
  const [plans, setPlans] = useState([]);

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
      if (data && data.length > 0) setPartnersList(data);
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
    <div className="relative">
      {/* Full-width Fixed Background Video Banner at the Top */}
      <section className="relative w-full h-[45vh] sm:h-screen overflow-hidden">
        <video 
          className="fixed top-0 left-0 w-full h-[45vh] sm:h-screen object-cover -z-20 pointer-events-none" 
          autoPlay 
          loop 
          muted 
          playsInline
        >
          <source src="/hero_background.mp4" type="video/mp4" />
        </video>
      </section>

      {/* Parallax Content Overlay Wrap - Scrolls up over the fixed video */}
      <div className="relative bg-white dark:bg-navy-950 z-10 pt-16 pb-0 space-y-24 border-t border-slate-200/50 dark:border-white/5 shadow-[0_-20px_50px_rgba(0,0,0,0.1)] dark:shadow-[0_-20px_50px_rgba(0,0,0,0.4)]">

      {/* Counters Stats Strip */}
      <section className="max-w-7xl mx-auto px-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, idx) => {
            const Icon = stat.icon;
            return (
              <div 
                key={idx} 
                className="glass-panel dark:glass-panel-gold rounded-3xl p-6 flex items-center justify-between border border-slate-200/40 dark:border-white/5 shadow-lg hover:shadow-xl hover:scale-[1.03] transition-all duration-300 transform group"
              >
                <div className="space-y-1 text-left">
                  <h3 className="text-2xl sm:text-3xl font-black text-navy-955 dark:text-white gold-gradient-text">
                    <AnimatedCounter value={stat.number} />
                  </h3>
                  <p className="text-[10px] sm:text-xs text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider">
                    {stat.label}
                  </p>
                </div>
                <div className="w-12 h-12 rounded-2xl bg-gold-500/10 text-gold-500 flex items-center justify-center text-xl shrink-0 group-hover:scale-110 group-hover:bg-gold-500/20 transition-all shadow-sm border border-gold-500/15">
                  <Icon />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Educational Section: What is Insurance & Types */}
      <section className="max-w-7xl mx-auto px-4 py-8 text-left space-y-12">
        <div className="text-center space-y-2">
          <span className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-gold-500 bg-gold-500/10 rounded-full">
            {t('fl_101')}
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-navy-950 dark:text-white">
            {t('what_is_ins_title')}
          </h2>
          <p className="text-xs text-slate-500 max-w-xl mx-auto">
            {t('what_is_ins_desc')}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="glass-panel rounded-2xl p-5 border border-slate-200/40 dark:border-white/5 space-y-3">
            <div className="p-3 bg-navy-500/10 text-navy-950 dark:text-white rounded-xl inline-block">
              <FaShieldAlt className="text-xl text-gold-500" />
            </div>
            <h3 className="text-xs font-bold text-navy-950 dark:text-white uppercase tracking-wider">{t('card_1_title')}</h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
              {t('card_1_desc')}
            </p>
          </div>

          <div className="glass-panel rounded-2xl p-5 border border-slate-200/40 dark:border-white/5 space-y-3">
            <div className="p-3 bg-navy-500/10 text-navy-950 dark:text-white rounded-xl inline-block">
              <FaHeartbeat className="text-xl text-gold-500" />
            </div>
            <h3 className="text-xs font-bold text-navy-950 dark:text-white uppercase tracking-wider">{t('card_2_title')}</h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
              {t('card_2_desc')}
            </p>
          </div>

          <div className="glass-panel rounded-2xl p-5 border border-slate-200/40 dark:border-white/5 space-y-3">
            <div className="p-3 bg-navy-500/10 text-navy-950 dark:text-white rounded-xl inline-block">
              <FaUserShield className="text-xl text-gold-500" />
            </div>
            <h3 className="text-xs font-bold text-navy-950 dark:text-white uppercase tracking-wider">{t('card_3_title')}</h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
              {t('card_3_desc')}
            </p>
          </div>

          <div className="glass-panel rounded-2xl p-5 border border-slate-200/40 dark:border-white/5 space-y-3">
            <div className="p-3 bg-navy-500/10 text-navy-950 dark:text-white rounded-xl inline-block">
              <FaCar className="text-xl text-gold-500" />
            </div>
            <h3 className="text-xs font-bold text-navy-950 dark:text-white uppercase tracking-wider">{t('card_4_title')}</h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
              {t('card_4_desc')}
            </p>
          </div>
        </div>
      </section>

      {/* Trust Values Section */}
      <section className="max-w-7xl mx-auto px-4 py-10 space-y-12">
        <div className="text-center">
          <span className="text-xs font-bold text-gold-500 uppercase tracking-widest bg-gold-500/10 px-3 py-1 rounded-full">
            Our Foundation
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-navy-950 dark:text-white mt-2">
            Why SK Smart is Chosen by Global Executives
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {values.map((val, idx) => {
            const Icon = val.icon;
            return (
              <div
                key={idx}
                className="glass-panel rounded-2xl p-6 text-left space-y-4 hover:shadow-lg transition-all duration-300 border border-slate-200/40 dark:border-white/5 group"
              >
                <div className="p-3 bg-navy-50 dark:bg-navy-900 text-gold-500 rounded-xl inline-block group-hover:scale-110 transition-transform">
                  <Icon className="text-xl" />
                </div>
                <h3 className="text-base font-bold text-navy-950 dark:text-white">
                  {val.title}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  {val.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>


      {/* Testimonials Strip */}
      <section className="bg-navy-950 py-16 text-white border-y border-white/5">
        <div className="max-w-7xl mx-auto px-4 space-y-12">
          <div className="text-center space-y-3">
            <span className="text-xs font-bold text-gold-400 uppercase tracking-widest">Reviews</span>
            <h2 className="text-2xl sm:text-3xl font-bold">{t('reviews_title')}</h2>
            <p className="text-xs text-slate-400 max-w-md mx-auto">
              {t('reviews_subtitle')}
            </p>
            <div className="flex justify-center space-x-1 pt-1 text-gold-400 text-sm">
              <FaStar /><FaStar /><FaStar /><FaStar /><FaStar />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((t, idx) => (
              <div key={idx} className="bg-navy-900/60 border border-white/5 rounded-2xl p-6 text-left space-y-4 flex flex-col justify-between">
                <p className="text-xs text-slate-300 leading-relaxed italic">
                  "{t.quote}"
                </p>
                <div className="pt-2 border-t border-white/5">
                  <h4 className="text-xs font-bold text-white">{t.author}</h4>
                  <p className="text-[10px] text-slate-500 mt-1">{t.role}</p>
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
