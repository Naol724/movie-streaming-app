import React, { useState, useEffect } from 'react'
import NetflixLogo from "../../assets/images/Netflix logo.png"
import MenuIcon from '@mui/icons-material/Menu';
import CloseIcon from '@mui/icons-material/Close';
import Search from '../Search/Search';
import UserProfile from '../UserProfile/UserProfile';
import Notifications from '../Notifications/Notifications';
import { useApp } from '../../context/AppContext';
import { t } from '../../utils/i18n';
import Classes from './header.module.css'

const Header = () => {
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const [activeSection, setActiveSection] = useState('home');
    const { setSearchQuery, language } = useApp();
    const label = (key) => t(language, key);

    // Handle scroll effect for header background
    useEffect(() => {
        const handleScroll = () => {
            const isScrolled = window.scrollY > 100;
            setScrolled(isScrolled);
        };

        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    // Handle click outside to close mobile menu
    useEffect(() => {
        const handleClickOutside = (event) => {
            // Check if click is outside the header container
            const headerContainer = document.querySelector(`.${Classes.header_outer_container}`);
            if (mobileMenuOpen && headerContainer && !headerContainer.contains(event.target)) {
                setMobileMenuOpen(false);
            }
        };

        if (mobileMenuOpen) {
            // Add a small delay to prevent immediate closing
            setTimeout(() => {
                document.addEventListener('click', handleClickOutside);
            }, 100);
            
            return () => document.removeEventListener('click', handleClickOutside);
        }
    }, [mobileMenuOpen]);

    const toggleMobileMenu = (e) => {
        e.stopPropagation();
        setMobileMenuOpen(!mobileMenuOpen);
    };

    const handleNavClick = (section) => {
        setMobileMenuOpen(false);
        setActiveSection(section);
        setSearchQuery('');

        if (section === 'home') {
            window.scrollTo({ top: 0, behavior: 'smooth' });
            return;
        }
        if (section === 'browse') {
            window.setTimeout(() => document.querySelector('.search-input')?.focus(), 60);
            return;
        }
        if (section === 'mylist') {
            window.setTimeout(() => scrollToSection('my list', 0, 'my-list'), 60);
            return;
        }

        const targets = {
            tvshows: 'netflix originals',
            movies: 'trending now',
            latest: 'top rated',
        };
        window.setTimeout(() => scrollToSection(targets[section] || 'netflix originals'), 60);
    };

    const scrollToSection = (sectionTitle, fallbackIndex = 0, elementId) => {
        const byId = elementId ? document.getElementById(elementId) : null;
        const rows = document.querySelectorAll('.row');
        let targetRow = byId;
        
        if (!targetRow) {
            rows.forEach(row => {
                const title = row.querySelector('h2');
                if (title && title.textContent.toLowerCase().includes(sectionTitle)) {
                    targetRow = row;
                }
            });
        }
        
        // Fallback to index if title not found
        if (!targetRow && rows[fallbackIndex]) {
            targetRow = rows[fallbackIndex];
        }
        
        if (targetRow) {
            const headerHeight = 80;
            const targetPosition = targetRow.offsetTop - headerHeight;
            window.scrollTo({ 
                top: targetPosition, 
                behavior: 'smooth' 
            });
        }
    };

    return (
        <div className={`${Classes.header_outer_container} ${scrolled ? Classes.scrolled : ''}`}>
            <div className={Classes.header_container}>
                <div className={Classes.header_left}>
                    <ul>
                        <li onClick={() => handleNavClick('home')}>
                            <img src={NetflixLogo} alt="Netflix Logo" />
                        </li>
                        <div className={Classes.nav_items}>
                            <li 
                                className={activeSection === 'home' ? Classes.active : ''}
                                onClick={() => handleNavClick('home')}
                            >
                                {label('home')}
                            </li>
                            <li 
                                className={activeSection === 'tvshows' ? Classes.active : ''}
                                onClick={() => handleNavClick('tvshows')}
                            >
                                {label('tv')}
                            </li>
                            <li 
                                className={activeSection === 'movies' ? Classes.active : ''}
                                onClick={() => handleNavClick('movies')}
                            >
                                {label('movies')}
                            </li>
                            <li 
                                className={activeSection === 'latest' ? Classes.active : ''}
                                onClick={() => handleNavClick('latest')}
                            >
                                {label('latest')}
                            </li>
                            <li 
                                className={activeSection === 'mylist' ? Classes.active : ''}
                                onClick={() => handleNavClick('mylist')}
                            >
                                {label('mylist')}
                            </li>
                            <li 
                                className={activeSection === 'browse' ? Classes.active : ''}
                                onClick={() => handleNavClick('browse')}
                            >
                                {label('browse')}
                            </li>
                        </div>
                    </ul>
                    
                    {/* Mobile menu toggle */}
                    <button 
                        className={`${Classes.mobile_menu_toggle} ${mobileMenuOpen ? Classes.menu_open : ''}`}
                        onClick={toggleMobileMenu}
                        aria-label="Toggle mobile menu"
                        aria-expanded={mobileMenuOpen}
                    >
                        {mobileMenuOpen ? <CloseIcon /> : <MenuIcon />}
                    </button>
                </div>
                
                <div className={Classes.header_right}>
                    <ul>
                        <li><Search menuOpen={mobileMenuOpen} onExpand={() => setMobileMenuOpen(false)} /></li>
                        <li><Notifications /></li>
                        <li><UserProfile /></li>
                    </ul>
                </div>
            </div>
            
            {/* Mobile navigation dropdown */}
            <div className={`${Classes.mobile_nav} ${mobileMenuOpen ? Classes.active : ''}`}>
                <ul>
                    <li onClick={() => handleNavClick('home')}>{label('home')}</li>
                    <li onClick={() => handleNavClick('tvshows')}>{label('tv')}</li>
                    <li onClick={() => handleNavClick('movies')}>{label('movies')}</li>
                    <li onClick={() => handleNavClick('latest')}>{label('latest')}</li>
                    <li onClick={() => handleNavClick('mylist')}>{label('mylist')}</li>
                    <li onClick={() => handleNavClick('browse')}>{label('browse')}</li>
                </ul>
            </div>
        </div>
    )
}

export default Header
