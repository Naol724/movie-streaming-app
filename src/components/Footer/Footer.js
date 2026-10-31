import React, { useEffect, useState } from 'react';
import Classes from './Footer.module.css';
import FacebookOutlined from '@mui/icons-material/Facebook';
import InstagramIcon from '@mui/icons-material/Instagram';
import YouTubeIcon from '@mui/icons-material/YouTube';
import TwitterIcon from '@mui/icons-material/Twitter';
import LanguageIcon from '@mui/icons-material/Language';
import PhoneIcon from '@mui/icons-material/Phone';
import { useApp } from '../../context/AppContext';
import { LANGUAGES, t } from '../../utils/i18n';

const EXTERNAL_LINKS = [
  [
    ['Audio Description', 'audio'],
    ['Help Center', 'https://help.netflix.com/'],
    ['Gift Cards', 'https://www.netflix.com/gift-cards'],
    ['Media Center', 'https://media.netflix.com/'],
  ],
  [
    ['Investor Relations', 'https://ir.netflix.net/'],
    ['Jobs', 'https://jobs.netflix.com/'],
    ['Terms of Use', 'https://help.netflix.com/legal/termsofuse'],
    ['Privacy', 'https://help.netflix.com/legal/privacy'],
  ],
  [
    ['Legal Notices', 'https://help.netflix.com/legal/notices'],
    ['Cookie Preferences', 'cookies'],
    ['Corporate Information', 'https://about.netflix.com/'],
    ['Contact Us', 'https://help.netflix.com/contactus'],
  ],
  [
    ['Account', 'account'],
    ['Redeem Gift Cards', 'https://www.netflix.com/redeem'],
    ['Buy Gift Cards', 'https://www.netflix.com/gift-cards'],
    ['Ways to Watch', 'https://devices.netflix.com/'],
  ],
];

const SOCIAL_LINKS = [
  { name: 'Facebook', href: 'https://www.facebook.com/netflix', icon: <FacebookOutlined /> },
  { name: 'Instagram', href: 'https://www.instagram.com/netflix', icon: <InstagramIcon /> },
  { name: 'YouTube', href: 'https://www.youtube.com/netflix', icon: <YouTubeIcon /> },
  { name: 'X', href: 'https://x.com/netflix', icon: <TwitterIcon /> },
];

const Footer = () => {
  const { language, setLanguage, setPanel, toast } = useApp();
  const [showLanguageDropdown, setShowLanguageDropdown] = useState(false);

  useEffect(() => {
    if (!showLanguageDropdown) return undefined;
    const close = (event) => {
      if (!event.target.closest(`.${Classes.language_selector}`)) {
        setShowLanguageDropdown(false);
      }
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [showLanguageDropdown]);

  const openItem = (target) => {
    if (target.startsWith('http')) return;
    setPanel(target);
  };

  return (
    <div className={Classes.footer_outer_container}>
      <div className={Classes.footer_inner_container}>
        <div className={Classes.footer_contact}>
          <p>{t(language, 'questions')}</p>
          <a className={Classes.phone_number} href="tel:18665797172">
            <PhoneIcon />
            <span>1-866-579-7172</span>
          </a>
        </div>

        <div className={Classes.footer_icons}>
          {SOCIAL_LINKS.map((social) => (
            <a
              key={social.name}
              className="social-icon"
              href={social.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Netflix on ${social.name}`}
            >
              {social.icon}
            </a>
          ))}
        </div>

        <div className={Classes.footer_data}>
          {EXTERNAL_LINKS.map((column) => (
            <div key={column[0][0]}>
              <ul>
                {column.map(([label, target]) => (
                  <li key={label}>
                    {target.startsWith('http') ? (
                      <a href={target} target="_blank" rel="noopener noreferrer">{label}</a>
                    ) : (
                      <button type="button" onClick={() => openItem(target)}>{label}</button>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className={Classes.language_selector}>
          <div
            className={Classes.language_dropdown}
            onClick={() => setShowLanguageDropdown(!showLanguageDropdown)}
          >
            <LanguageIcon />
            <span>{language}</span>
            <div className={`${Classes.dropdown_arrow} ${showLanguageDropdown ? Classes.open : ''}`}>
              ▼
            </div>
          </div>

          {showLanguageDropdown && (
            <div className={Classes.language_options}>
              {LANGUAGES.map((item) => (
                <div
                  key={item}
                  className={`${Classes.language_option} ${language === item ? Classes.selected : ''}`}
                  onClick={() => {
                    setLanguage(item);
                    setShowLanguageDropdown(false);
                    toast(`Language set to ${item}`);
                  }}
                >
                  {item}
                </div>
              ))}
            </div>
          )}
        </div>

        <button type="button" className={Classes.service_code} onClick={() => setPanel('service')}>
          {t(language, 'service')}
        </button>

        <div className={Classes.copyright}>
          © 1997-2026 Netflix, Inc.
        </div>
      </div>
    </div>
  );
};

export default Footer;
