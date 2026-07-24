import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { useTranslation } from '../../context/LanguageContext';
import { Button } from '../ui/Button';
import { Drawer } from '../ui/Drawer';
import { Logo } from '../ui/Logo';
import { FaSun, FaMoon, FaBars, FaTimes, FaShieldAlt, FaGlobe, FaChevronDown } from 'react-icons/fa';

export const Navbar = () => {
  const { isDark, toggleTheme } = useTheme();
  const { user, logout, isAuthenticated, login } = useAuth();
  const { locale: currentLang, setLocale: setCurrentLang, t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [showLangDropdown, setShowLangDropdown] = useState(false);
  const dropdownRef = React.useRef(null);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => {
      setShowLangDropdown(false);
      if (window.scrollY > 80) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };

    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowLangDropdown(false);
      }
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside, { passive: true });
    
    return () => {
      window.removeEventListener('scroll', handleScroll);
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, []);

  const languages = [
    { code: 'en', name: 'English', label: 'EN' },
    { code: 'ta', name: 'தமிழ்', label: 'தமிழ்' },
    { code: 'te', name: 'తెలుగు', label: 'తెలుగు' },
    { code: 'ml', name: 'മലയാളം', label: 'മലയാളം' },
    { code: 'hi', name: 'हिन्दी', label: 'हिन्दी' }
  ];

  const navLinks = [
    { name: t('home'), path: '/' },
    { name: t('about'), path: '/about' },
    { name: t('plans'), path: '/plans' },
    { name: t('calc'), path: '/calculator' },
    { name: t('contact'), path: '/support' }
  ];

  const handleDashboardRedirect = () => {
    navigate('/auth');
  };

  const isActive = (path) => location.pathname === path;
  const isHome = location.pathname === '/';
  const showDarkNavbar = !isHome || scrolled;

  return (
    <div className={`${isHome ? 'fixed left-1/2 -translate-x-1/2' : 'sticky mx-auto'} top-0 z-40 transition-all duration-500 ${scrolled ? 'pt-2 px-2 sm:px-4 w-full md:w-max' : 'pt-2 sm:pt-4 px-2 sm:px-4 w-full md:w-max'}`}>
      <nav className={`transition-all duration-500 border backdrop-blur-xl shadow-lg ${scrolled ? 'rounded-full' : 'rounded-2xl'} ${
        showDarkNavbar 
          ? 'border-white/10 bg-black/40 text-white shadow-black/40' 
          : 'border-white/40 bg-white/60 text-black shadow-slate-200/50'
      }`}>
        <div className={`transition-all duration-500 ${scrolled ? 'px-6 sm:px-8' : 'px-4 sm:px-6 lg:px-8'}`}>
          <div className={`flex items-center justify-between md:justify-center md:space-x-4 lg:space-x-6 transition-all duration-500 ${scrolled ? 'py-1' : 'py-2 sm:py-3'}`}>
          {/* Logo */}
          <Link to="/" className="flex items-center shrink-0">
            <Logo showTagline={false} scrolled={scrolled} />
          </Link>

          {/* Desktop Nav Links */}
          <div className="hidden md:flex items-center space-x-8">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                to={link.path}
                className={`text-sm font-bold whitespace-nowrap transition-all duration-300 hover:text-gold-500 hover:scale-105 active:scale-95 transform glow-nav-item ${
                  isActive(link.path)
                    ? 'text-gold-500 active'
                    : showDarkNavbar 
                      ? 'text-slate-100' 
                      : 'text-black'
                }`}
              >
                {link.name}
              </Link>
            ))}
          </div>

          {/* Actions */}
          <div className="hidden md:flex items-center space-x-4">
            {/* Language Selector Dropdown */}
            <div 
              className="relative"
              ref={dropdownRef}
              onMouseEnter={() => setShowLangDropdown(true)}
              onMouseLeave={() => setShowLangDropdown(false)}
            >
              <button
                onClick={() => setShowLangDropdown(!showLangDropdown)}
                className={`flex items-center space-x-1.5 px-3 py-1.5 border rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  showDarkNavbar 
                    ? 'bg-zinc-900 border-zinc-800 text-white hover:bg-zinc-800' 
                    : 'bg-slate-150 border-slate-200 text-black hover:bg-slate-200'
                }`}
              >
                <FaGlobe className="text-slate-400" />
                <span>{languages.find(l => l.code === currentLang)?.label}</span>
                <FaChevronDown className="text-[10px] text-slate-400" />
              </button>

              {showLangDropdown && (
                <div className="absolute right-0 top-full pt-2 w-32 z-50">
                  <div className="bg-white dark:bg-navy-900 border border-slate-200/50 dark:border-white/5 rounded-2xl shadow-xl overflow-hidden text-left text-xs">
                    {languages.map((lang) => (
                      <button
                        key={lang.code}
                        onClick={() => {
                          setCurrentLang(lang.code);
                          setShowLangDropdown(false);
                        }}
                        className={`w-full px-4 py-2 hover:bg-slate-100 dark:hover:bg-navy-950/40 text-left font-semibold ${
                          currentLang === lang.code ? 'text-gold-500 bg-gold-500/5' : 'text-navy-950 dark:text-slate-300'
                        }`}
                      >
                        {lang.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {isAuthenticated ? (
              <div className="flex items-center space-x-2">
                <Button variant="secondary" size="sm" onClick={() => navigate('/dashboard')}>
                  {t('dashboard')}
                </Button>
                <Button variant="outline" size="sm" onClick={logout}>
                  {t('logout')}
                </Button>
              </div>
            ) : (
              <Button variant="gold" size="sm" onClick={handleDashboardRedirect}>
                {t('login')}
              </Button>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden flex items-center space-x-2">
            <button
              onClick={() => setIsOpen(true)}
              className={`p-2 rounded-xl cursor-pointer transition-colors ${
                showDarkNavbar 
                  ? 'hover:bg-zinc-900 text-slate-100' 
                  : 'hover:bg-slate-100 text-black'
              }`}
            >
              <FaBars className="text-lg" />
            </button>
          </div>
        </div>

      {/* Mobile Navigation Drawer */}
      <Drawer isOpen={isOpen} onClose={() => setIsOpen(false)} title="SK Smart Investments" position="right" size="sm">
        <div className="flex flex-col h-full justify-between pb-8">
          <div className="flex flex-col space-y-5">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                to={link.path}
                onClick={() => setIsOpen(false)}
                className={`text-sm font-extrabold uppercase tracking-wider py-2.5 px-3 rounded-xl transition-all ${
                  isActive(link.path)
                    ? 'bg-gold-500/10 text-gold-500 border border-gold-500/20'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-navy-900/50'
                }`}
              >
                {link.name}
              </Link>
            ))}

            {/* Mobile Language Selector */}
            <div className="border-t border-slate-200/50 dark:border-white/5 pt-5 px-3">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 flex items-center space-x-1.5">
                <FaGlobe className="text-gold-500" />
                <span>{t('select_lang')}</span>
              </p>
              <div className="grid grid-cols-2 gap-2 text-[11px]">
                {languages.map((lang) => (
                  <button
                    key={lang.code}
                    onClick={() => {
                      setCurrentLang(lang.code);
                    }}
                    className={`py-2 px-2.5 rounded-xl border text-center font-bold transition-all cursor-pointer ${
                      currentLang === lang.code
                        ? 'bg-gold-500/10 border-gold-500 text-gold-500 font-extrabold'
                        : 'border-slate-200/60 dark:border-white/10 text-slate-500 hover:bg-slate-50 dark:hover:bg-navy-900/40'
                    }`}
                  >
                    {lang.name}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="border-t border-slate-200/50 dark:border-white/5 pt-5 px-3 flex flex-col space-y-2.5">
            {isAuthenticated ? (
              <>
                <Button
                  variant="primary"
                  className="w-full py-3 rounded-xl font-bold tracking-wide"
                  onClick={() => {
                    setIsOpen(false);
                    navigate('/dashboard');
                  }}
                >
                  {t('dashboard')}
                </Button>
                <Button
                  variant="outline"
                  className="w-full py-3 rounded-xl font-bold tracking-wide border-slate-200/80 dark:border-white/10"
                  onClick={() => {
                    setIsOpen(false);
                    logout();
                  }}
                >
                  {t('logout')}
                </Button>
              </>
            ) : (
              <Button
                variant="gold"
                className="w-full py-3 rounded-xl font-extrabold tracking-wider"
                onClick={() => {
                  setIsOpen(false);
                  handleDashboardRedirect();
                }}
              >
                {t('login')}
              </Button>
            )}
          </div>
        </div>
      </Drawer>
        </div>
      </nav>
    </div>
  );
};
export default Navbar;
