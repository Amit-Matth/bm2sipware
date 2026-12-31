'use client';

import {useState, useEffect, useRef} from 'react';
import {useRouter} from 'next/navigation';
import Link from 'next/link';
import Script from 'next/script';
import {useCart} from '@/components/CartProvider';
import {Img} from '@/components/ProductCard';
import Loading from '@/app/loading';
import SavingsOfferCard from '@/components/SavingsOfferCard';
import CheckoutHeader from '@/components/CheckoutHeader';
import { trackInitiateCheckout, trackPurchase } from '@/lib/pixel';
import {
  inr,
  calcDeliveryFee,
  calcHandlingFee,
  DELIVERY_FEE_PER_UNIT,
  HANDLING_FEE_PER_UNIT
} from '@/lib/format';

// Predefined list of Indian States
const INDIAN_STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
  'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka',
  'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram',
  'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu',
  'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
  'Andaman and Nicobar Islands', 'Chandigarh', 'Dadra and Nagar Haveli and Daman and Diu',
  'Delhi', 'Jammu and Kashmir', 'Ladakh', 'Lakshadweep', 'Puducherry'
];

// Predefined list of popular Indian Cities (including Bhiwani and major cities/districts across all Indian States & UTs)
const POPULAR_CITIES = Array.from(new Set([
  // Major Metros & Tier 1
  'Mumbai', 'Delhi', 'Bengaluru', 'Hyderabad', 'Ahmedabad', 'Chennai', 'Kolkata', 'Surat', 'Pune',
  // Haryana (including Bhiwani and all major cities/districts)
  'Bhiwani', 'Gurugram', 'Faridabad', 'Panipat', 'Ambala', 'Yamunanagar', 'Rohtak', 'Hisar', 'Karnal',
  'Sonipat', 'Panchkula', 'Sirsa', 'Bahadurgarh', 'Jind', 'Thanesar', 'Kaithal', 'Rewari', 'Palwal',
  'Narnaul', 'Fatehabad', 'Ganaur', 'Tosham', 'Loharu', 'Charkhi Dadri', 'Nuh', 'Hodal', 'Tohana',
  // Delhi NCR & Surrounding
  'Noida', 'Greater Noida', 'Ghaziabad', 'Meerut', 'Agra', 'Aligarh', 'Mathura',
  'Saharanpur', 'Moradabad', 'Muzaffarnagar', 'Bulandshahr', 'Hapur', 'Bijnor', 'Rampur', 'Shahjahanpur',
  // Rajasthan
  'Jaipur', 'Jodhpur', 'Udaipur', 'Kota', 'Ajmer', 'Bikaner', 'Alwar', 'Bhilwara', 'Sikar', 'Pali',
  'Bharatpur', 'Ganganagar', 'Kishangarh', 'Baran', 'Dhaulpur', 'Tonk', 'Beawar', 'Hanumangarh',
  // Uttar Pradesh
  'Lucknow', 'Kanpur', 'Varanasi', 'Prayagraj (Allahabad)', 'Bareilly', 'Gorakhpur', 'Ayodhya (Faizabad)',
  'Jhansi', 'Firozabad', 'Loni', 'Etawah', 'Mirzapur', 'Sambhal', 'Amroha', 'Hardoi', 'Fatehpur',
  'Raebareli', 'Orai', 'Sitapur', 'Bahraich',
  // Maharashtra
  'Nagpur', 'Nashik', 'Aurangabad (Chhatrapati Sambhajinagar)', 'Thane', 'Solapur',
  'Kolhapur', 'Amravati', 'Nanded', 'Sangli', 'Jalgaon', 'Akola', 'Latur', 'Dhule', 'Ahmednagar',
  'Chandrapur', 'Parbhani', 'Jalna', 'Bhusawal', 'Navi Mumbai', 'Panvel', 'Satara', 'Beed', 'Yavatmal',
  // Karnataka
  'Mysuru', 'Hubballi-Dharwad', 'Mangalore (Mangaluru)', 'Belgaum (Belagavi)', 'Gulbarga (Kalaburagi)',
  'Davanagere', 'Bellary (Ballari)', 'Shimoga (Shivamogga)', 'Tumkur', 'Raichur', 'Bidar', 'Udupi', 'Hassan',
  // Tamil Nadu
  'Coimbatore', 'Madurai', 'Tiruchirappalli (Trichy)', 'Salem', 'Tirunelveli', 'Erode',
  'Vellore', 'Dindigul', 'Thanjavur', 'Thoothukudi (Tuticorin)', 'Ranipet', 'Sivakasi', 'Karur', 'Nagercoil',
  // Gujarat
  'Vadodara', 'Rajkot', 'Bhavnagar', 'Jamnagar', 'Junagadh', 'Gandhinagar',
  'Anand', 'Navsari', 'Morbi', 'Nadiad', 'Mehsana', 'Bhuj', 'Porbandar', 'Valsad', 'Vapi',
  // West Bengal
  'Howrah', 'Durgapur', 'Asansol', 'Siliguri', 'Bardhaman', 'Malda', 'Baharampur',
  'Kharagpur', 'Haldia', 'Raiganj', 'Krishnanagar', 'Darjeeling', 'Purulia', 'Jalpaiguri',
  // Madhya Pradesh
  'Indore', 'Gwalior', 'Jabalpur', 'Ujjain', 'Sagar', 'Dewas', 'Satna', 'Ratlam',
  'Rewa', 'Murwara (Katni)', 'Singrauli', 'Burhanpur', 'Khandwa', 'Bhind', 'Chhindwara', 'Guna',
  // Bihar
  'Gaya', 'Bhagalpur', 'Muzaffarpur', 'Purnia', 'Darbhanga', 'Bihar Sharif', 'Arrah',
  'Begusarai', 'Katihar', 'Munger', 'Chhapra', 'Bettiah', 'Saharsa', 'Sasaram', 'Hajipur', 'Siwan',
  // Andhra Pradesh
  'Visakhapatnam', 'Vijayawada', 'Guntur', 'Nellore', 'Kurnool', 'Kakinada', 'Rajamahendravaram',
  'Tirupati', 'Anantapur', 'Vizianagaram', 'Eluru', 'Ongole', 'Nandyal', 'Machilipatnam', 'Adoni',
  // Telangana
  'Warangal', 'Nizamabad', 'Karimnagar', 'Ramagundam', 'Khammam', 'Mahbubnagar', 'Nalgonda',
  // Kerala
  'Thiruvananthapuram', 'Kochi (Cochin)', 'Kozhikode (Calicut)', 'Kollam', 'Thrissur', 'Kannur',
  'Alappuzha', 'Kottayam', 'Palakkad', 'Manjeri', 'Thalassery', 'Ponnani', 'Vatakara',
  // Odisha
  'Bhubaneswar', 'Cuttack', 'Rourkela', 'Brahmapur (Berhampur)', 'Sambalpur', 'Puri', 'Balasore',
  'Bhadrak', 'Baripada', 'Jharsuguda', 'Jeypore',
  // Jharkhand
  'Ranchi', 'Jamshedpur', 'Dhanbad', 'Bokaro Steel City', 'Deoghar', 'Hazaribagh', 'Giridih',
  'Ramgarh', 'Medininagar (Daltonganj)', 'Phusro',
  // Assam
  'Guwahati', 'Silchar', 'Dibrugarh', 'Jorhat', 'Nagaon', 'Tinsukia', 'Tezpur', 'Bongaigaon',
  // Chhattisgarh
  'Raipur', 'Bhilai', 'Bilaspur', 'Korba', 'Durg', 'Rajnandgaon', 'Raigarh', 'Jagdalpur', 'Ambikapur',
  // Uttarakhand
  'Dehradun', 'Haridwar', 'Roorkee', 'Haldwani', 'Rudrapur', 'Kashipur', 'Rishikesh', 'Pithoragarh',
  // Himachal Pradesh
  'Shimla', 'Dharamshala', 'Solan', 'Mandi', 'Palampur', 'Baddi', 'Nahan', 'Kullu', 'Chamba', 'Una',
  // Punjab
  'Ludhiana', 'Amritsar', 'Jalandhar', 'Patiala', 'Bathinda', 'Hoshiarpur', 'Mohali (SAS Nagar)',
  'Batala', 'Pathankot', 'Moga', 'Abohar', 'Malerkotla', 'Khanna', 'Phagwara', 'Muktsar', 'Barnala',
  // Jammu and Kashmir & Ladakh
  'Srinagar', 'Jammu', 'Anantnag', 'Baramulla', 'Sopore', 'Kathua', 'Udhampur', 'Leh', 'Kargil',
  // Goa & North East States
  'Panaji', 'Margao', 'Vasco da Gama', 'Mapusa', 'Agartala', 'Shillong', 'Aizawl', 'Imphal',
  'Kohima', 'Dimapur', 'Gangtok', 'Itanagar', 'Naharlagun',
  // UTs
  'Chandigarh', 'Puducherry', 'Port Blair', 'Silvassa', 'Daman', 'Diu', 'Kavaratti'
]));

// Clean SVG Icons
function IconGift({size = 20, color = 'var(--blue)'}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 12 20 22 4 22 4 12"></polyline>
      <rect x="2" y="7" width="20" height="5"></rect>
      <line x1="12" y1="22" x2="12" y2="7"></line>
      <path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z"></path>
      <path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z"></path>
    </svg>
  );
}

function IconCreditCard({size = 20, color = 'var(--blue)'}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="1" y="4" width="22" height="16" rx="2" ry="2"></rect>
      <line x1="1" y1="10" x2="23" y2="10"></line>
    </svg>
  );
}

function IconCash({size = 20, color = 'var(--blue)'}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="6" width="20" height="12" rx="2"></rect>
      <circle cx="12" cy="12" r="2"></circle>
      <path d="M6 12h.01M18 12h.01"></path>
    </svg>
  );
}

function IconShieldCheck({size = 18, color = 'var(--blue)'}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
      <polyline points="9 12 11 14 15 10"></polyline>
    </svg>
  );
}

function IconAlert({size = 18, color = 'currentColor'}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{display: 'inline-block', verticalAlign: 'middle', marginRight: 6}}>
      <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
      <line x1="12" y1="9" x2="12" y2="13"></line>
      <line x1="12" y1="17" x2="12.01" y2="17"></line>
    </svg>
  );
}

// Header-only icons (no text, used for card title chips)
function IconPin({size = 18, color = '#fff'}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0 1 18 0z"></path>
      <circle cx="12" cy="10" r="3"></circle>
    </svg>
  );
}

function IconReceipt({size = 18, color = '#fff'}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 2v20l2-1.5L8 22l2-1.5L12 22l2-1.5L16 22l2-1.5L20 22V2l-2 1.5L16 2l-2 1.5L12 2l-2 1.5L8 2 6 3.5 4 2z"></path>
      <line x1="8" y1="8" x2="16" y2="8"></line>
      <line x1="8" y1="12" x2="16" y2="12"></line>
    </svg>
  );
}

function IconWallet({size = 18, color = '#fff'}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 7H5a2 2 0 0 1 0-4h13v4z"></path>
      <path d="M3 5v14a2 2 0 0 0 2 2h15V7"></path>
      <circle cx="16" cy="14" r="1.2"></circle>
    </svg>
  );
}

function IconSearch({size = 16, color = 'currentColor'}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="8"></circle>
      <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
    </svg>
  );
}

function IconUser({size = 16, color = 'currentColor'}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
      <circle cx="12" cy="7" r="4"></circle>
    </svg>
  );
}

function IconTag({size = 14, color = 'currentColor'}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"></path>
      <line x1="7" y1="7" x2="7.01" y2="7"></line>
    </svg>
  );
}

function IconPen({size = 14, color = 'currentColor'}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 20h9"></path>
      <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path>
    </svg>
  );
}

function IconMapPin({size = 14, color = 'currentColor'}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
      <circle cx="12" cy="10" r="3"></circle>
    </svg>
  );
}

function IconChevronDown({size = 16, color = 'var(--blue)'}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="6 9 12 15 18 9"></polyline>
    </svg>
  );
}

// Reusable card header: icon chip + title (same on every card = symmetry)
function CardHead({icon, children}) {
  return (
    <div className="ck-head">
      <span className="ck-chip">{icon}</span>
      <h3>{children}</h3>
    </div>
  );
}

// All styling for the checkout page lives here (shared by every state of the page)
function CheckoutStyles() {
  return (
    <style suppressHydrationWarning>{`
      @keyframes ck-spin {
        to { transform: rotate(360deg); }
      }

      @keyframes ck-float {
        0%, 100% { transform: translateY(0); }
        50%      { transform: translateY(-8px); }
      }

      @keyframes ck-scaleIn {
        0% { transform: scale(0.6); opacity: 0; }
        100% { transform: scale(1); opacity: 1; }
      }

      @keyframes ck-mode-glow {
        0% {
          opacity: 0.45;
          transform: translateY(3px) scale(0.98);
          filter: brightness(1.25);
        }
        50% {
          opacity: 0.85;
          filter: brightness(1.15);
        }
        100% {
          opacity: 1;
          transform: translateY(0) scale(1);
          filter: brightness(1);
        }
      }

      .ck-mode-anim {
        animation: ck-mode-glow 0.38s cubic-bezier(0.16, 1, 0.3, 1) both;
      }

      .wrap.ct-wrap {
        max-width: 1100px;
        margin: 0 auto;
        padding: 40px 16px 80px;
      }
      .ct-empty {
        position: relative;
        overflow: hidden;
        border-radius: 40px;
        padding: 72px 28px 64px;
        text-align: center;
        color: #fff;
        background:
          radial-gradient(900px 400px at 0% 100%, rgba(191, 243, 212, 0.22), transparent 60%),
          linear-gradient(135deg, #121e4d 0%, var(--blue) 100%);
        box-shadow: 0 40px 80px -40px rgba(36, 60, 143, 0.45);
      }
      .ct-empty::before {
        content: '';
        position: absolute;
        top: -260px;
        right: -260px;
        width: 720px;
        height: 720px;
        border-radius: 50%;
        background: repeating-radial-gradient(circle at center, transparent 0 46px, rgba(255, 255, 255, 0.09) 47px 48px);
        pointer-events: none;
      }
      .ct-empty > * { position: relative; z-index: 1; }
      .ct-empty-icon {
        width: 96px; height: 96px; border-radius: 30px; background: #fff; display: flex; align-items: center; justify-content: center; margin: 0 auto 24px; transform: rotate(-6deg);
        box-shadow: 0 0 0 10px rgba(255, 255, 255, 0.12), 0 24px 40px -14px rgba(0, 0, 0, 0.35);
      }

      .ck-page,
      .ck-state,
      .ck-overlay {
        --ck-mint: #bff3d4;
        --ck-deep: #121e4d;
        --ck-soft: rgba(36, 60, 143, 0.08);
        --ck-glow: rgba(36, 60, 143, 0.25);
      }

      /* ───────── Page shell ───────── */
      @keyframes ckPageIn {
        from { opacity: 0; transform: translateY(16px); }
        to { opacity: 1; transform: none; }
      }

      .ck-page {
        animation: ckPageIn 0.45s cubic-bezier(0.16, 1, 0.3, 1) both;
        position: relative;
        isolation: isolate;
        overflow-x: clip;
      }

      .ck-page::before,
      .ck-page::after {
        content: '';
        position: absolute;
        z-index: -1;
        border-radius: 50%;
        pointer-events: none;
        filter: blur(80px);
      }

      .ck-page::before {
        width: 420px;
        height: 420px;
        left: -160px;
        top: 260px;
        background: rgba(191, 243, 212, 0.55);
      }

      .ck-page::after {
        width: 380px;
        height: 380px;
        right: -140px;
        bottom: 80px;
        background: var(--ck-soft);
      }

      .ck-page .wrap.ck-wrap {
        max-width: 1100px;
        margin: 0 auto;
        padding: 24px 16px 64px;
      }

      /* Title Banner Header Card */
      .ck-page .ck-title {
        position: relative;
        overflow: hidden;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 28px;
        margin-bottom: 40px;
        padding: clamp(28px, 4vw, 44px) clamp(24px, 4vw, 48px);
        border-radius: 32px;
        color: #fff;
        background:
          radial-gradient(700px 320px at 0% 100%, rgba(191, 243, 212, 0.2), transparent 60%),
          linear-gradient(135deg, #121e4d 0%, var(--blue) 100%);
        box-shadow: 0 30px 60px -30px rgba(36, 60, 143, 0.45);
        text-align: center;
      }
      .ck-title > * { position: relative; z-index: 1; }

      /* faint grid */
      .ck-title::before {
        content: '';
        position: absolute;
        inset: 0;
        z-index: 0;
        pointer-events: none;
        background-image:
          linear-gradient(rgba(255,255,255,.05) 1px, transparent 1px),
          linear-gradient(90deg, rgba(255,255,255,.05) 1px, transparent 1px);
        background-size: 34px 34px;
        -webkit-mask-image: radial-gradient(ellipse at 80% 40%, #000 15%, transparent 75%);
        mask-image: radial-gradient(ellipse at 80% 40%, #000 15%, transparent 75%);
      }
      .ck-title::after { content: none; }

      .ck-rings {
        position: absolute !important;
        top: -220px; right: -180px;
        width: 520px; height: 520px;
        border-radius: 50%;
        z-index: 0 !important;
        pointer-events: none;
        background: repeating-radial-gradient(circle at center, transparent 0 40px, rgba(255,255,255,.09) 41px 42px);
        animation: ckSpin 60s linear infinite;
      }
      .ck-glow {
        position: absolute !important;
        left: 6%; bottom: -120px;
        width: 260px; height: 260px;
        border-radius: 50%;
        z-index: 0 !important;
        pointer-events: none;
        background: radial-gradient(circle at 30% 30%, rgba(191,243,212,.5), transparent 70%);
        filter: blur(6px);
        animation: ckFloat 7s ease-in-out infinite;
      }
      .ck-float { position: absolute !important; z-index: 0 !important; pointer-events: none; opacity: .9; }
      .ck-mug { width: 74px; left: 46%; top: 14px; animation: ckBobL 6s ease-in-out infinite; }
      .ck-bottle { width: 58px; left: 38%; bottom: 10px; animation: ckBobR 7s ease-in-out infinite; }

      /* left */
      .ck-left {
        min-width: 0;
        display: flex;
        flex-direction: column;
        align-items: center;
        text-align: center;
      }
      .ck-title h1 {
        margin: 0 0 12px;
        font-size: clamp(2.4rem, 5.4vw, 3.8rem);
        font-weight: 800;
        line-height: 1;
        letter-spacing: -0.04em;
        color: #fff;
        text-shadow: 0 10px 40px rgba(0,0,0,.18);
      }
      .ck-title p {
        display: inline-flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 6px;
        margin: 0;
        font-size: 0.9rem;
        font-weight: 700;
        color: #0f172a;
        background: #fff;
        padding: 8px 18px;
        border-radius: 99px;
        box-shadow: 0 4px 16px rgba(0,0,0,.12);
        line-height: 1.4;
      }

      /* timer widget */
      .ck-timer {
        --accent: #bff3d4;
        flex: none;
        display: flex;
        align-items: center;
        gap: 16px;
        padding: 16px 22px 16px 16px;
        border-radius: 24px;
        color: var(--accent);
        background: rgba(255,255,255,.12);
        border: 1px solid rgba(255,255,255,.28);
        -webkit-backdrop-filter: blur(14px);
        backdrop-filter: blur(14px);
        box-shadow: 0 18px 40px rgba(0,0,0,.2), inset 0 1px 0 rgba(255,255,255,.25);
        transition: background .4s ease, border-color .4s ease;
      }
      .ck-clock { position: relative; width: 60px; height: 60px; display: grid; place-items: center; flex: none; }
      .ck-clock-ring { position: absolute; inset: 0; width: 100%; height: 100%; }
      .ck-clock-arc { transform-origin: 50% 50%; animation: ckSpin 3s linear infinite; }
      .ck-clock-ico { position: relative; }
      .ck-tbody { display: flex; flex-direction: column; gap: 8px; }
      .ck-tlabel {
        font-size: .74rem;
        font-weight: 700;
        letter-spacing: .08em;
        text-transform: uppercase;
        color: rgba(255,255,255,.78);
      }
      .ck-digits { display: flex; align-items: center; gap: 6px; }
      .ck-digits b {
        min-width: 52px;
        padding: 8px 6px;
        border-radius: 14px;
        text-align: center;
        font-size: 1.9rem;
        font-weight: 800;
        line-height: 1;
        letter-spacing: -0.02em;
        font-variant-numeric: tabular-nums;
        color: var(--accent);
        background: rgba(8, 16, 48, .45);
        border: 1px solid rgba(255,255,255,.14);
        box-shadow: inset 0 -3px 0 rgba(255,255,255,.06);
        animation: ckTick .45s cubic-bezier(.2,.8,.2,1);
      }
      .ck-digits i {
        font-style: normal;
        font-size: 1.7rem;
        font-weight: 800;
        color: rgba(255,255,255,.7);
        animation: ckBlink 1s steps(2, start) infinite;
      }

      /* last 60 seconds */
      .ck-timer.low {
        --accent: #ffd0c9;
        background: rgba(239, 68, 68, .22);
        border-color: rgba(255, 160, 150, .55);
        animation: ckPulse 1.2s ease-in-out infinite;
      }

      @keyframes ckSpin { to { transform: rotate(360deg); } }
      @keyframes ckFloat { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-14px); } }
      @keyframes ckBobL { 0%,100% { transform: translateY(0) rotate(-8deg); } 50% { transform: translateY(-10px) rotate(-2deg); } }
      @keyframes ckBobR { 0%,100% { transform: translateY(0) rotate(8deg); } 50% { transform: translateY(-12px) rotate(2deg); } }
      @keyframes ckTick { from { opacity: .3; transform: translateY(-8px) scale(.92); } to { opacity: 1; transform: none; } }
      @keyframes ckBlink { 50% { opacity: .25; } }
      @keyframes ckPulse { 0%,100% { box-shadow: 0 18px 40px rgba(0,0,0,.2), 0 0 0 0 rgba(239,68,68,.45); } 50% { box-shadow: 0 18px 40px rgba(0,0,0,.2), 0 0 0 10px rgba(239,68,68,0); } }

      @media (max-width: 860px) {
        .ck-page .ck-title { flex-direction: column; align-items: flex-start; gap: 22px; border-radius: 28px; }
        .ck-timer { width: 100%; box-sizing: border-box; }
        .ck-float { display: none; }
      }
      @media (max-width: 420px) {
        .ck-digits b { min-width: 44px; font-size: 1.6rem; }
        .ck-clock { width: 50px; height: 50px; }
      }
      @media (prefers-reduced-motion: reduce) {
        .ck-title *, .ck-timer { animation: none !important; }
      }

      /* ───────── Two-column layout (flexible content heights) ───────── */
      .ck-page .ck-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 20px;
        align-items: start;
      }

      .ck-col {
        display: flex;
        flex-direction: column;
        gap: 20px;
        min-width: 0;
      }

      .ck-card {
        position: relative;
        background: #fff;
        padding: 34px 28px 28px;
        border-radius: 30px;
        box-shadow:
          0 34px 64px -38px var(--ck-glow),
          0 0 0 1px rgba(36, 60, 143, 0.08);
      }

      /* Coloured top edge on every card */
      .ck-card::before {
        content: '';
        position: absolute;
        top: 0;
        left: 30px;
        right: 30px;
        height: 5px;
        border-radius: 0 0 8px 8px;
        background: linear-gradient(90deg, var(--blue), var(--ck-mint));
      }

      .ck-summary {
        display: flex;
        flex-direction: column;
        gap: 24px;
      }

      /* Card header: tilted chip, title, trailing line */
      .ck-head {
        display: flex;
        align-items: center;
        gap: 14px;
        margin-bottom: 22px;
      }

      .ck-head::after {
        content: '';
        flex: 1;
        height: 2px;
        border-radius: 2px;
        background: linear-gradient(90deg, rgba(36, 60, 143, 0.25), transparent);
      }

      .ck-head h3 {
        margin: 0;
        order: 0;
        font-size: 1.2rem;
        font-weight: 800;
        letter-spacing: -0.02em;
      }

      .ck-chip {
        width: 40px;
        height: 40px;
        border-radius: 13px;
        transform: rotate(-6deg);
        background: linear-gradient(135deg, var(--blue), var(--ck-deep));
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
        box-shadow: 0 12px 22px -10px var(--ck-glow);
      }

      /* ───────── Form ───────── */
      .ck-page .ck-form {
        display: grid;
        gap: 14px;
      }

      .ck-page .ck-form .f2 {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 14px;
      }

      .ck-page .ck-form input {
        width: 100%;
        padding: 14px 16px;
        font-size: 0.98rem;
        color: var(--ink);
        background: #fff;
        border: 1.5px solid rgba(36, 60, 143, 0.14);
        border-radius: 16px;
        outline: none;
        box-shadow: 0 8px 18px -14px var(--ck-glow);
        transition: border-color 0.15s ease, box-shadow 0.15s ease;
      }

      .ck-page .ck-form input::placeholder {
        color: var(--mute);
      }

      .ck-page .ck-form input:focus {
        border-color: var(--blue);
        box-shadow: 0 0 0 4px rgba(36, 60, 143, 0.14);
      }

      .ck-page .ck-form input:disabled {
        background: var(--bg);
        color: var(--mute);
        cursor: not-allowed;
        opacity: 0.92;
      }

      /* Mobile with fixed +91 prefix */
      .ck-page .ck-phone {
        display: flex;
        align-items: center;
        min-width: 0;
        width: 100%;
        height: 50px;
        box-sizing: border-box;
        overflow: hidden;
        background: var(--ck-soft);
        border: 1.5px solid rgba(36, 60, 143, 0.14);
        border-radius: 16px;
        box-shadow: 0 8px 18px -14px var(--ck-glow);
        transition: border-color 0.15s ease, box-shadow 0.15s ease;
      }

      .ck-page .ck-phone.is-disabled {
        background: var(--bg);
      }

      .ck-page .ck-phone:focus-within {
        border-color: var(--blue);
        box-shadow: 0 0 0 4px rgba(36, 60, 143, 0.14);
      }

      .ck-page .ck-phone span {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        height: 100%;
        line-height: 1;
        flex-shrink: 0;
        padding: 0 16px;
        background: transparent;
        border-right: 1.5px solid rgba(36, 60, 143, 0.14);
        color: var(--ck-deep);
        font-weight: 800;
        font-size: 0.92rem;
        box-sizing: border-box;
      }

      .ck-page .ck-form .ck-phone input {
        flex: 1;
        min-width: 0;
        height: 100%;
        border: 0 !important;
        border-radius: 0 14px 14px 0 !important;
        box-shadow: none !important;
        background: #fff !important;
      }

      .ck-page .ck-phone.is-disabled input {
        background: var(--bg) !important;
        border-radius: 0 14px 14px 0 !important;
        box-shadow: none !important;
      }

      /* Email input with info icon */
      .ck-page .ck-email-wrap {
        display: flex;
        align-items: center;
        min-width: 0;
        width: 100%;
        height: 50px;
        box-sizing: border-box;
        overflow: hidden;
        background: #fff;
        border: 1.5px solid rgba(36, 60, 143, 0.14);
        border-radius: 16px;
        box-shadow: 0 8px 18px -14px var(--ck-glow);
        transition: border-color 0.15s ease, box-shadow 0.15s ease;
      }
      .ck-page .ck-email-wrap.is-disabled {
        background: var(--bg);
      }
      .ck-page .ck-email-wrap:focus-within {
        border-color: var(--blue);
        box-shadow: 0 0 0 4px rgba(36, 60, 143, 0.14);
      }
      .ck-page .ck-email-wrap input {
        flex: 1;
        min-width: 0;
        height: 100%;
        border: 0 !important;
        border-radius: 14px 0 0 14px !important;
        box-shadow: none !important;
        background: transparent !important;
      }
      .ck-page .ck-email-info {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        height: 100%;
        padding: 0 14px;
        cursor: pointer;
        color: var(--blue);
        flex-shrink: 0;
        user-select: none;
      }

      /* ───────── Option tiles (payment + packaging) ───────── */
      .ck-opts {
        display: grid;
        gap: 12px;
      }

      .ck-page .ck-opt {
        display: flex;
        align-items: center;
        gap: 14px;
        padding: 14px 16px;
        cursor: pointer;
        border-radius: 20px;
        background: #fff;
        border: 1.5px solid rgba(36, 60, 143, 0.1);
        transition: transform 0.22s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.22s ease, border-color 0.22s ease, background 0.22s ease;
      }

      .ck-page .ck-opt:hover {
        transform: translateY(-2px);
        border-color: rgba(36, 60, 143, 0.4);
        box-shadow: 0 16px 28px -18px var(--ck-glow);
      }

      .ck-page .ck-opt.on {
        border-color: var(--blue);
        background: linear-gradient(100deg, var(--ck-soft) 0%, #fff 75%);
        box-shadow:
          0 0 0 4px rgba(36, 60, 143, 0.12),
          0 18px 30px -20px var(--ck-glow);
      }

      /* Custom radio / checkbox */
      .ck-page .ck-opt input {
        appearance: none;
        -webkit-appearance: none;
        width: 22px;
        height: 22px;
        margin: 0;
        flex-shrink: 0;
        cursor: pointer;
        background: #fff;
        border: 2px solid rgba(36, 60, 143, 0.3);
        transition: background 0.15s ease, border-color 0.15s ease, box-shadow 0.15s ease;
      }

      .ck-page .ck-opt input[type='radio'] {
        border-radius: 50%;
      }

      .ck-page .ck-opt input[type='checkbox'] {
        border-radius: 7px;
      }

      .ck-page .ck-opt input:checked {
        background: var(--blue);
        border-color: var(--blue);
        box-shadow: inset 0 0 0 4px #fff;
      }

      .ck-page .ck-opt input[type='checkbox']:checked {
        box-shadow: inset 0 0 0 3px #fff;
      }

      .ck-ico {
        width: 42px;
        height: 42px;
        border-radius: 14px;
        background: linear-gradient(160deg, #fff, var(--ck-soft));
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
        box-shadow: 0 10px 18px -12px var(--ck-glow);
      }

      .ck-opt-txt {
        display: flex;
        flex-direction: column;
        gap: 3px;
        min-width: 0;
        flex: 1;
      }

      .ck-opt-txt b {
        font-size: 0.95rem;
        font-weight: 800;
        color: var(--ink);
      }

      .ck-opt-txt small {
        font-size: 0.8rem;
        color: var(--mute);
        line-height: 1.4;
      }

      .ck-check-badge {
        width: 26px;
        height: 26px;
        border-radius: 50%;
        background: var(--blue);
        color: #fff;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 0.85rem;
        font-weight: 800;
        flex-shrink: 0;
        margin-left: auto;
        box-shadow: 0 4px 12px rgba(36, 60, 143, 0.3);
        animation: ck-scaleIn 0.25s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards;
      }

      .ck-uncheck-badge {
        width: 26px;
        height: 26px;
        border-radius: 50%;
        background: #f1f3f5;
        border: 2px solid rgba(36, 60, 143, 0.2);
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
        margin-left: auto;
        transition: all 0.2s ease;
      }

      .ck-warn {
        margin-top: 16px;
        padding: 14px 16px;
        border-radius: 18px;
        background: #fef3f2;
        border: 1.5px solid #fecdca;
        color: #b42318;
        font-size: 0.86rem;
        font-weight: 600;
        line-height: 1.5;
      }

      /* ───────── Order summary ───────── */
      .ck-items {
        display: grid;
        gap: 10px;
        margin-bottom: 20px;
      }

      .ck-item {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 14px;
        padding: 10px 14px 10px 10px;
        border-radius: 20px;
        background: var(--ck-soft);
      }

      .ck-item-l {
        display: flex;
        align-items: center;
        gap: 14px;
        min-width: 0;
      }

      .ck-item-l img {
        width: 52px !important;
        height: 52px !important;
        border-radius: 15px !important;
        object-fit: cover;
        box-shadow: 0 0 0 3px #fff, 0 10px 18px -10px var(--ck-glow);
      }

      .ck-item-t {
        min-width: 0;
      }

      .ck-item-n {
        font-size: 0.93rem;
        font-weight: 700;
        color: var(--ink);
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .ck-item-q {
        margin-top: 2px;
        font-size: 0.8rem;
        color: var(--mute);
      }

      .ck-item-p {
        flex-shrink: 0;
        font-weight: 800;
        font-size: 0.95rem;
        color: var(--ck-deep);
      }

      .ck-page .ck-lines {
        display: grid;
        gap: 12px;
      }

      .ck-page .ck-lines .line {
        display: flex;
        align-items: baseline;
        justify-content: space-between;
        gap: 12px;
        padding: 0;
        border: 0;
        font-size: 0.93rem;
        font-weight: 600;
      }

      .ck-page .ck-lines .line .k {
        color: var(--mute);
      }

      .ck-page .ck-lines .line .v {
        font-weight: 800;
        color: var(--ink);
      }

      /* Total line: clean divider & typography (avoids duplicate dark pill CTA) */
      .ck-page .ck-lines .line.tot {
        align-items: center;
        margin-top: 6px;
        padding-top: 16px;
        border: 0;
        border-top: 1.5px dashed rgba(36, 60, 143, 0.18);
        border-radius: 0;
        background: transparent;
        box-shadow: none;
        color: var(--ink);
        font-size: 1.05rem;
        font-weight: 800;
        letter-spacing: -0.01em;
      }

      .ck-page .ck-lines .line.tot span {
        color: var(--ink);
      }

      /* Pay button */
      .btn.ck-pay {
        position: relative;
        overflow: hidden;
        display: block;
        width: 100%;
        padding: 19px;
        border: 0;
        border-radius: 99px;
        font-size: 1.08rem;
        font-weight: 800;
        letter-spacing: 0.01em;
        color: #fff;
        background: linear-gradient(135deg, var(--blue) 0%, var(--ck-deep) 100%);
        box-shadow: 0 24px 40px -20px var(--ck-glow);
        transition: transform 0.18s ease, box-shadow 0.18s ease;
      }

      .btn.ck-pay::after {
        content: '';
        position: absolute;
        top: 0;
        bottom: 0;
        left: -60%;
        width: 40%;
        transform: skewX(-20deg);
        background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.35), transparent);
        transition: left 0.6s ease;
      }

      .btn.ck-pay:hover:not(:disabled) {
        transform: translateY(-3px);
        box-shadow: 0 30px 46px -20px var(--ck-glow);
      }

      .btn.ck-pay:hover:not(:disabled)::after {
        left: 120%;
      }

      .btn.ck-pay:disabled {
        opacity: 0.65;
        cursor: not-allowed;
      }

      .ck-secure {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 10px;
        margin-top: 16px;
        padding: 12px 16px;
        border-radius: 99px;
        background: var(--ck-soft);
        color: var(--mute);
        font-size: 0.82rem;
        font-weight: 600;
        text-align: center;
      }

      /* ───────── Full-screen states ───────── */
      @keyframes ck-pulse-ring {
        0% { transform: scale(0.88); opacity: 0.65; }
        70% { transform: scale(1.28); opacity: 0; }
        100% { transform: scale(1.28); opacity: 0; }
      }
      @keyframes ck-bar-slide {
        0% { transform: translateX(-100%); }
        100% { transform: translateX(260%); }
      }
      @keyframes ck-check-draw {
        to { stroke-dashoffset: 0; }
      }
      @keyframes ck-card-in {
        from { opacity: 0; transform: translateY(14px) scale(0.96); }
        to { opacity: 1; transform: none; }
      }

      .ck-overlay {
        position: fixed;
        inset: 0;
        z-index: 9999;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 20px;
        text-align: center;
        overflow: hidden;
        background:
          radial-gradient(640px 360px at 50% 15%, rgba(36, 60, 143, 0.14), transparent 70%),
          radial-gradient(520px 320px at 50% 85%, rgba(16, 185, 129, 0.14), transparent 70%),
          rgba(246, 246, 243, 0.86);
        backdrop-filter: blur(12px);
      }

      .ck-overlay-card {
        width: 100%;
        max-width: 420px;
        margin: auto;
        padding: 38px 30px 32px;
        border-radius: 28px;
        background: rgba(255, 255, 255, 0.96);
        border: 1.5px solid rgba(36, 60, 143, 0.12);
        box-shadow: 0 28px 70px -18px rgba(22, 32, 43, 0.22);
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 14px;
        animation: ck-card-in 0.35s cubic-bezier(0.22, 1, 0.36, 1) both;
      }

      .ck-success-card {
        border-color: rgba(5, 150, 105, 0.18);
        box-shadow: 0 28px 70px -18px rgba(5, 150, 105, 0.22);
      }

      @media (prefers-reduced-motion: reduce) {
        .ck-success-icon, .ck-success-tick, .ck-loader-ring, .ck-loader-orb::before, .ck-loader-bar > span {
          animation-duration: 0.01ms !important;
          animation-iteration-count: 1 !important;
        }
      }

      .ck-success-icon {
        width: 76px;
        height: 76px;
        display: grid;
        place-items: center;
        border-radius: 50%;
        color: #059669;
        background: radial-gradient(circle, #ecfdf5 0 58%, #d1fae5 59% 100%);
        box-shadow: 0 0 0 8px rgba(16, 185, 129, 0.08);
        animation: ck-success-pop 0.55s cubic-bezier(0.2, 0.8, 0.2, 1) both;
      }

      .ck-success-tick {
        stroke-dasharray: 24;
        stroke-dashoffset: 24;
        animation: ck-check-draw 0.65s ease 0.25s forwards;
      }

      @keyframes ck-success-pop {
        0% { opacity: 0; transform: scale(0.55); }
        75% { opacity: 1; transform: scale(1.12); }
        100% { transform: scale(1); }
      }

      .ck-loader-orb {
        position: relative;
        width: 84px;
        height: 84px;
        display: grid;
        place-items: center;
        margin-bottom: 4px;
      }

      .ck-loader-orb::before {
        content: "";
        position: absolute;
        inset: 4px;
        border-radius: 50%;
        background: rgba(36, 60, 143, 0.16);
        animation: ck-pulse-ring 1.8s ease-out infinite;
      }

      .ck-loader-ring {
        position: absolute;
        inset: 0;
        animation: ck-spin 1.4s linear infinite;
      }

      .ck-loader-bar {
        width: 100%;
        max-width: 240px;
        height: 5px;
        border-radius: 99px;
        background: rgba(36, 60, 143, 0.1);
        overflow: hidden;
        margin-top: 6px;
      }

      .ck-loader-bar > span {
        display: block;
        width: 42%;
        height: 100%;
        border-radius: 99px;
        background: linear-gradient(90deg, var(--blue), #10b981, var(--blue));
        animation: ck-bar-slide 1.25s ease-in-out infinite;
      }

      .ck-overlay h3 {
        margin: 0;
        font-size: 1.32rem;
        font-weight: 800;
        letter-spacing: -0.02em;
        color: var(--ink);
      }

      .ck-overlay p {
        margin: 0;
        max-width: 320px;
        font-size: 0.92rem;
        line-height: 1.55;
        color: var(--mute);
      }

      .ck-secure-pill {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 6px 14px;
        border-radius: 99px;
        background: #f0f4ff;
        color: var(--blue);
        font-size: 0.76rem;
        font-weight: 800;
        letter-spacing: 0.03em;
        text-transform: uppercase;
      }

      .ck-success-icon {
        width: 82px;
        height: 82px;
        margin: 0 auto 18px;
        border-radius: 50%;
        background: #ecfdf5;
        border: 1.5px solid #a7f3d0;
        display: grid;
        place-items: center;
        box-shadow: 0 12px 28px -10px rgba(16, 185, 129, 0.45);
      }

      .ck-success-tick {
        stroke-dasharray: 40;
        stroke-dashoffset: 40;
        animation: ck-check-draw 0.55s ease 0.15s forwards;
      }

      .wrap.ck-state {
        padding: 96px 16px;
        text-align: center;
      }

      .wrap.ck-state h2 {
        margin: 0 0 10px;
        font-size: 2rem;
        font-weight: 800;
        letter-spacing: -0.03em;
      }

      .wrap.ck-state h1 {
        margin: 0 0 12px;
        font-size: clamp(1.8rem, 5vw, 2.6rem);
        font-weight: 800;
        letter-spacing: -0.035em;
      }

      .wrap.ck-state p {
        margin: 0 0 26px;
        color: var(--mute);
      }

      .wrap.ck-state.ck-narrow {
        max-width: 600px;
        margin: 0 auto;
        padding: 72px 16px;
      }

      .btn.ck-state-btn {
        padding: 16px 32px;
        border: 0;
        border-radius: 99px;
        font-weight: 800;
        color: #fff;
        background: linear-gradient(135deg, var(--blue), var(--ck-deep));
        box-shadow: 0 22px 36px -18px var(--ck-glow);
        transition: transform 0.18s ease, box-shadow 0.18s ease;
      }

      .btn.ck-state-btn:hover {
        transform: translateY(-3px);
      }

      /* ───────── Responsive ───────── */
      @media (max-width: 900px) {
        .ck-page .ck-grid {
          grid-template-columns: 1fr;
        }
        .ck-page .ck-title {
          border-radius: 32px;
          padding: 44px 20px 40px;
        }
      }

      @media (max-width: 560px) {
        .ck-page .wrap.ck-wrap {
          padding-top: 24px;
        }
        .ck-page .ck-form .f2 {
          grid-template-columns: 1fr;
        }
        .ck-card {
          padding: 32px 18px 22px;
          border-radius: 26px;
        }
        .ck-saved-addr-head {
          font-size: 0.8rem;
          gap: 4px 10px;
        }
        .ck-manage-link {
          font-size: 0.78rem;
        }
        .ck-addr-mode-switch {
          padding: 3px;
          gap: 3px;
        }
        .ck-mode-tab {
          padding: 7px 4px;
          font-size: 0.74rem;
        }
        .ck-page .ck-title {
          border-radius: 28px;
        }
      }

      @media (prefers-reduced-motion: reduce) {
        .ck-title::after {
          animation: none;
        }
        .ck-page .ck-opt,
        .btn.ck-pay,
        .btn.ck-state-btn {
          transition: none;
        }
        .ck-page .ck-opt:hover,
        .btn.ck-pay:hover:not(:disabled),
        .btn.ck-state-btn:hover {
          transform: none;
        }
      }

      /* Guest Auth Banner & Saved Address Search UI */
      .ck-auth-banner {
        margin-bottom: 20px;
        padding: 16px 18px;
        border-radius: 20px;
        background: linear-gradient(135deg, rgba(36, 60, 143, 0.06) 0%, rgba(191, 243, 212, 0.25) 100%);
        border: 1.5px solid rgba(36, 60, 143, 0.16);
        display: flex;
        flex-direction: column;
        gap: 10px;
      }

      .ck-auth-badge {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        font-size: 0.78rem;
        font-weight: 800;
        text-transform: uppercase;
        letter-spacing: 0.05em;
        color: var(--blue);
      }

      .ck-auth-body b {
        display: block;
        font-size: 0.95rem;
        color: var(--ink);
        margin-bottom: 2px;
      }

      .ck-auth-body p {
        margin: 0;
        font-size: 0.84rem;
        color: var(--mute);
        line-height: 1.4;
      }

      .ck-auth-btn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
        padding: 10px 18px;
        border-radius: 99px;
        background: var(--blue);
        color: #fff !important;
        font-size: 0.85rem;
        font-weight: 700;
        text-decoration: none;
        box-shadow: 0 4px 14px rgba(36, 60, 143, 0.22);
        transition: transform 0.15s ease, background 0.15s ease;
        align-self: flex-start;
      }

      .ck-auth-btn:hover {
        transform: translateY(-1px);
        background: var(--ck-deep);
      }

      .ck-saved-addr-sec {
        margin-bottom: 20px;
        display: flex;
        flex-direction: column;
        gap: 12px;
      }

      .ck-saved-addr-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 6px 10px;
        font-size: 0.84rem;
        font-weight: 700;
        color: var(--ink);
      }

      .ck-manage-link {
        font-size: 0.8rem;
        color: var(--blue);
        font-weight: 700;
        text-decoration: underline;
        white-space: nowrap;
        flex-shrink: 0;
      }

      .ck-addr-search-box {
        position: relative;
        display: flex;
        align-items: center;
      }

      .ck-addr-search-box svg {
        position: absolute;
        left: 14px;
        pointer-events: none;
      }

      .ck-addr-search-box input {
        width: 100%;
        padding: 10px 36px 10px 38px !important;
        border-radius: 14px !important;
        border: 1.5px solid rgba(36, 60, 143, 0.16) !important;
        font-size: 0.86rem !important;
        background: #fff !important;
      }

      .ck-search-clear {
        position: absolute;
        right: 12px;
        background: none;
        border: none;
        color: var(--mute);
        cursor: pointer;
        font-size: 0.85rem;
        padding: 2px 6px;
      }

      .ck-addr-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
        gap: 10px;
      }

      .ck-addr-card {
        padding: 12px 14px;
        border-radius: 16px;
        border: 1.5px solid rgba(36, 60, 143, 0.14);
        background: #fff;
        cursor: pointer;
        transition: all 0.18s ease;
        display: flex;
        flex-direction: column;
        gap: 4px;
      }

      .ck-addr-card:hover {
        border-color: var(--blue);
        box-shadow: 0 8px 18px -10px var(--ck-glow);
        transform: translateY(-1px);
      }

      .ck-addr-card.is-active {
        border-color: var(--blue);
        background: linear-gradient(135deg, rgba(36, 60, 143, 0.06) 0%, #fff 100%);
        box-shadow: 0 0 0 3px rgba(36, 60, 143, 0.12);
      }

      .ck-addr-card-top {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
      }

      .ck-addr-tag {
        font-size: 0.85rem;
        color: var(--ink);
        display: flex;
        align-items: center;
        gap: 6px;
      }

      .ck-def-badge {
        font-size: 0.68rem;
        font-weight: 800;
        padding: 2px 6px;
        border-radius: 99px;
        background: rgba(36, 60, 143, 0.1);
        color: var(--blue);
      }

      .ck-selected-pill {
        font-size: 0.72rem;
        font-weight: 800;
        color: #059669;
        background: #ecfdf5;
        padding: 2px 8px;
        border-radius: 99px;
      }

      .ck-addr-street {
        font-size: 0.82rem;
        color: var(--ink);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .ck-addr-loc {
        font-size: 0.76rem;
        color: var(--mute);
      }

      .ck-addr-mode-switch {
        display: flex;
        align-items: center;
        gap: 4px;
        background: var(--bg);
        padding: 4px;
        border-radius: 99px;
        border: 1px solid var(--line);
        margin-bottom: 14px;
        width: 100%;
      }

      .ck-mode-tab {
        flex: 1;
        min-width: 0;
        padding: 8px 10px;
        border-radius: 99px;
        border: 0;
        background: transparent;
        color: var(--mute);
        font-size: clamp(0.72rem, 2.2vw, 0.82rem);
        font-weight: 700;
        cursor: pointer;
        transition: all 0.2s ease;
        text-align: center;
        white-space: nowrap;
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }

      .ck-mode-tab.is-active {
        background: #fff;
        color: var(--blue);
        box-shadow: 0 4px 14px rgba(36, 60, 143, 0.12);
      }

      .ck-addr-select-row {
        display: flex;
        gap: 10px;
        align-items: center;
        flex-wrap: wrap;
      }

      .ck-custom-dropdown-trigger {
        width: 100%;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding: 13px 16px;
        border-radius: 16px;
        border: 1.5px solid rgba(36, 60, 143, 0.18);
        background: #fff;
        font-size: 0.88rem;
        font-weight: 700;
        color: var(--ink);
        cursor: pointer;
        box-shadow: 0 4px 16px -4px rgba(36, 60, 143, 0.18);
        margin: 2px 0;
        transition: all 0.18s ease;
      }

      .ck-custom-dropdown-trigger:hover,
      .ck-custom-dropdown-trigger.is-open {
        border-color: var(--blue);
        box-shadow: 0 0 0 3.5px rgba(36, 60, 143, 0.12);
      }

      .ck-custom-dropdown-trigger.is-selected {
        background: linear-gradient(135deg, rgba(36, 60, 143, 0.05) 0%, #fff 100%);
        border-color: var(--blue);
      }

      .ck-dropdown-arrow {
        font-size: 0.72rem;
        color: var(--blue);
        flex-shrink: 0;
      }

      .ck-dropdown-backdrop {
        position: fixed;
        inset: 0;
        z-index: 80;
      }

      .ck-custom-dropdown-menu {
        position: absolute;
        top: calc(100% + 8px);
        left: 0;
        right: 0;
        z-index: 90;
        background: #fff;
        border-radius: 20px;
        border: 1.5px solid rgba(36, 60, 143, 0.16);
        box-shadow: 0 16px 40px -12px rgba(22, 32, 43, 0.22);
        padding: 8px;
        display: flex;
        flex-direction: column;
        gap: 4px;
        max-height: 280px;
        overflow-y: auto;
        animation: ck-card-in 0.2s cubic-bezier(0.2, 0.8, 0.2, 1) both;
      }

      .ck-dropdown-section-title {
        font-size: 0.74rem;
        font-weight: 800;
        text-transform: uppercase;
        letter-spacing: 0.05em;
        color: var(--mute);
        padding: 6px 10px 4px;
      }

      .ck-dropdown-item {
        padding: 10px 12px;
        border-radius: 12px;
        cursor: pointer;
        transition: background 0.15s ease;
        display: flex;
        flex-direction: column;
      }

      .ck-dropdown-item:hover {
        background: var(--ck-soft);
      }

      .ck-dropdown-item.is-active {
        background: rgba(36, 60, 143, 0.08);
        border-left: 3px solid var(--blue);
      }

      .ck-dropdown-item-new {
        border-top: 1px dashed rgba(36, 60, 143, 0.18);
        margin-top: 4px;
        padding-top: 10px;
      }

      .ck-deselect-btn {
        padding: 8px 14px;
        border-radius: 99px;
        border: 1.5px solid #fecaca;
        background: #fef2f2;
        color: #b91c1c;
        font-size: 0.78rem;
        font-weight: 800;
        cursor: pointer;
        transition: all 0.15s ease;
        white-space: nowrap;
      }

      .ck-deselect-btn:hover {
        background: #fee2e2;
        border-color: #f87171;
      }

      .ck-new-tag-pill {
        padding: 8px 14px;
        border-radius: 99px;
        background: var(--ck-soft);
        color: var(--blue);
        font-size: 0.78rem;
        font-weight: 800;
        white-space: nowrap;
      }

      .ck-no-addr-notice {
        padding: 12px 16px;
        border-radius: 14px;
        background: var(--ck-soft);
        font-size: 0.84rem;
        color: var(--mute);
        margin-bottom: 14px;
      }
    `}</style>
  );
}

const normalizePhone10 = (raw) =>
  String(raw || '')
    .replace(/[\s\-()]/g, '')
    .replace(/^(\+91|91|0)/, '')
    .replace(/\D/g, '')
    .slice(0, 10);

export default function Checkout() {
  const {
    selectedItems,
    buyNowItem,
    clearBuyNow,
    removeItemsByKey
  } = useCart();
  const r = useRouter();
  const [isBuyNowMode, setIsBuyNowMode] = useState(false);
  const [buyNowProduct, setBuyNowProduct] = useState(null);
  const [f, setF] = useState({name: '', email: '', phone: '', line1: '', line2: '', city: '', state: '', pincode: ''});
  const [accountUser, setAccountUser] = useState(null);
  const [savedAddresses, setSavedAddresses] = useState([]);
  const [selectedAddrId, setSelectedAddrId] = useState('');
  const [addrMode, setAddrMode] = useState('saved'); // 'saved' | 'manual'
  const [customDropdownOpen, setCustomDropdownOpen] = useState(false);
  const [stateDropdownOpen, setStateDropdownOpen] = useState(false);
  const [stateSearch, setStateSearch] = useState('');
  const [cityDropdownOpen, setCityDropdownOpen] = useState(false);
  const [citySearch, setCitySearch] = useState('');
  const [mode, setMode] = useState('online'); // 'online' | 'cod'
  const [config, setConfig] = useState({
    gen_discount: 0,
    sale_discount: 0,
    bulk_discount: 10,
    prepaid_discount: 20,
    sale_title: 'Christmas Special',
    enable_delivery_fee: false,
    delivery_fee_amount: 30,
    enable_handling_fee: false,
    handling_fee_amount: 20
  });
  const [busy, setBusy] = useState(false);
  const [redirecting, setRedirecting] = useState(false);
  const [isCodOrder, setIsCodOrder] = useState(false);
  const [msg, setMsg] = useState('');
  const [mounted, setMounted] = useState(false);
  const [timeLeft, setTimeLeft] = useState(900); // 15 minutes checkout session
  const [showOtpModal, setShowOtpModal] = useState(false);

  useEffect(() => {
    if (showOtpModal) {
      const prevBody = document.body.style.overflow;
      const prevHtml = document.documentElement.style.overflow;
      document.body.style.overflow = 'hidden';
      document.documentElement.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = prevBody;
        document.documentElement.style.overflow = prevHtml;
      };
    }
  }, [showOtpModal]);

  const [otpDigits, setOtpDigits] = useState(['', '', '', '', '', '']);
  const otpCode = otpDigits.join('');
  const otpRefs = useRef([]);
  const [otpVerifying, setOtpVerifying] = useState(false);
  const [otpError, setOtpError] = useState('');

  const handleOtpChange = (index, value) => {
    const digit = value.replace(/\D/g, '').slice(-1);
    const newDigits = [...otpDigits];
    newDigits[index] = digit;
    setOtpDigits(newDigits);
    setOtpError('');

    if (digit && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === 'Backspace') {
      if (!otpDigits[index] && index > 0) {
        otpRefs.current[index - 1]?.focus();
      } else {
        const newDigits = [...otpDigits];
        newDigits[index] = '';
        setOtpDigits(newDigits);
      }
    } else if (e.key === 'ArrowLeft' && index > 0) {
      otpRefs.current[index - 1]?.focus();
    } else if (e.key === 'ArrowRight' && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpPaste = (e, startIndex = 0) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (pastedData) {
      const newDigits = [...otpDigits];
      for (let i = 0; i < pastedData.length && (startIndex + i) < 6; i++) {
        newDigits[startIndex + i] = pastedData[i];
      }
      setOtpDigits(newDigits);
      const nextIndex = Math.min(startIndex + pastedData.length, 5);
      otpRefs.current[nextIndex]?.focus();
    }
  };
  const [showSpamTip, setShowSpamTip] = useState(true);
  const [sendingCode, setSendingCode] = useState(false);
  const [codeSent, setCodeSent] = useState(false);
  const [emailVerified, setEmailVerified] = useState(false);
  const [showVerifiedBadge, setShowVerifiedBadge] = useState(false);

  useEffect(() => {
    if (emailVerified) {
      setShowVerifiedBadge(true);
      const timer = setTimeout(() => {
        setShowVerifiedBadge(false);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [emailVerified]);

  useEffect(() => {
    try {
      if (!accountUser?.email && (f.email || f.phone)) {
        localStorage.setItem('bm2_guest_profile', JSON.stringify(f));
      }
    } catch {}
  }, [f, accountUser]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    setTimeLeft(900);

    // Approach 2: Track checkout visit once per session
    const visitedKey = 'bm2_checkout_visited';
    if (!sessionStorage.getItem(visitedKey)) {
      sessionStorage.setItem(visitedKey, '1');
      fetch('/api/checkout-visit', { method: 'POST' }).catch(() => {});
    }

    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const formattedTime = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  const [tm, ts] = String(formattedTime).split(':');
  const secsLeft = (parseInt(tm, 10) || 0) * 60 + (parseInt(ts, 10) || 0);
  const lowTime = secsLeft > 0 && secsLeft <= 60;

  const [sessionExpired, setSessionExpired] = useState(false);
  const [leaveConfirmTarget, setLeaveConfirmTarget] = useState(null);
  const isNavigatingRef = useRef(false);

  // Warn user on page refresh, tab close, or navigating away from checkout
  useEffect(() => {
    const warningMessage = 'Are you sure you want to leave or refresh? Your secure checkout session will reset.';

    function handleBeforeUnload(e) {
      if (redirecting || busy || isNavigatingRef.current) return;
      e.preventDefault();
      e.returnValue = warningMessage;
      return warningMessage;
    }

    function handleLinkClick(e) {
      if (redirecting || busy || isNavigatingRef.current) return;
      const target = e.target.closest('a');
      if (!target) return;
      // Do not block links opening in a new tab (target="_blank")
      if (target.getAttribute('target') === '_blank') return;
      const href = target.getAttribute('href');
      if (!href || href.startsWith('#') || href.startsWith('javascript:')) return;

      try {
        const targetUrl = new URL(target.href, window.location.href);
        if (targetUrl.pathname !== window.location.pathname) {
          e.preventDefault();
          e.stopPropagation();
          setLeaveConfirmTarget(targetUrl.href);
        }
      } catch {}
    }

    window.addEventListener('beforeunload', handleBeforeUnload);
    document.addEventListener('click', handleLinkClick, true);

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      document.removeEventListener('click', handleLinkClick, true);
    };
  }, [redirecting, busy]);

  useEffect(() => {
    if (timeLeft === 0) {
      setSessionExpired(true);
    }
  }, [timeLeft]);

  useEffect(() => {
    setMounted(true);
    try {
      const params = new URLSearchParams(window.location.search);
      setIsBuyNowMode(params.get('mode') === 'buynow');
      const saved = sessionStorage.getItem('buy_now_item');
      if (saved) {
        setBuyNowProduct(JSON.parse(saved));
      }
    } catch {}

    const fetchConfig = () => {
      fetch('/api/globalConfigs', { cache: 'no-store' })
        .then(res => res.json())
        .then(d => {
          if (d) {
            setConfig({
              gen_discount: d.gen_discount !== undefined ? Number(d.gen_discount) : 0,
              sale_discount: d.sale_discount !== undefined ? Number(d.sale_discount) : 0,
              bulk_discount: d.bulk_discount !== undefined ? Number(d.bulk_discount) : 10,
              prepaid_discount: d.prepaid_discount !== undefined ? Number(d.prepaid_discount) : 20,
              sale_title: d.sale_title || 'Christmas Special',
              enable_delivery_fee: Boolean(d.enable_delivery_fee),
              delivery_fee_amount: Number(d.delivery_fee_amount || 30),
              enable_handling_fee: Boolean(d.enable_handling_fee),
              handling_fee_amount: Number(d.handling_fee_amount || 20)
            });
          }
        })
        .catch(() => {});
    };

    fetchConfig();
    const configInterval = setInterval(fetchConfig, 8000);
    window.addEventListener('bm2-sync-refresh', fetchConfig);

    // Check authentication & prefill checkout fields from logged-in account (allow guest checkout)
    fetch('/api/users/me', { cache: 'no-store' })
      .then(res => res.json())
      .then(data => {
        const u = data?.user;
        if (!u) {
          try {
            const savedGuest = localStorage.getItem('bm2_guest_profile');
            if (savedGuest) {
              const parsed = JSON.parse(savedGuest);
              setF(prev => ({ ...prev, ...parsed }));
            }
          } catch {}
          setAddrMode('manual');
          return;
        }
        const acctPhone = normalizePhone10(u.phone || '');
        setAccountUser({
          name: u.name || '',
          email: u.email || '',
          phone: acctPhone,
        });
        const addrs = Array.isArray(u.addresses) ? u.addresses : [];
        setSavedAddresses(addrs);

        // Always prefill name, email, and phone from user account profile
        setF(prev => ({
          ...prev,
          name: u.name || prev.name || '',
          email: u.email || prev.email || '',
          phone: acctPhone || prev.phone || ''
        }));

        if (addrs.length === 0) {
          setAddrMode('manual');
        } else {
          setAddrMode('saved');
          const def = addrs.find(a => a.isDefault) || addrs[0] || null;
          if (def) {
            setSelectedAddrId(def.id || '');
            applySavedAddress(def);
          }
        }
      })
      .catch(() => {
        try {
          const savedGuest = localStorage.getItem('bm2_guest_profile');
          if (savedGuest) {
            const parsed = JSON.parse(savedGuest);
            setF(prev => ({ ...prev, ...parsed }));
          }
        } catch {}
        setAddrMode('manual');
      });

    return () => {
      clearInterval(configInterval);
      window.removeEventListener('bm2-sync-refresh', fetchConfig);
    };
  }, []);

  const checkoutItems = isBuyNowMode && (buyNowItem || buyNowProduct) ? [buyNowItem || buyNowProduct] : selectedItems;

  useEffect(() => {
    if (mounted && !checkoutItems.length && !redirecting && !busy) {
      try {
        window.location.replace('/shop');
      } catch {
        r.replace('/shop');
      }
    }
  }, [mounted, checkoutItems.length, redirecting, busy, r]);
  const count = checkoutItems.reduce((a, i) => a + i.qty, 0);
  const rawSubtotal = checkoutItems.reduce((a, i) => a + i.qty * i.price, 0);

  const bulkDiscountTotal = checkoutItems.reduce((acc, i) => {
    if (i.qty >= 2) {
      return acc + i.qty * config.bulk_discount;
    }
    return acc;
  }, 0);

  const subtotal = Math.max(0, rawSubtotal - bulkDiscountTotal);

  const everydaySavingsTotal = count * config.gen_discount;
  const saleSavingsTotal = count * config.sale_discount;
  const originalSubtotal = subtotal + everydaySavingsTotal + saleSavingsTotal + bulkDiscountTotal;
  const totalSavings = everydaySavingsTotal + saleSavingsTotal + bulkDiscountTotal;
  const enableDelivery = Boolean(config.enable_delivery_fee);
  const deliveryFeeAmt = Number(config.delivery_fee_amount || 30);
  const enableHandling = Boolean(config.enable_handling_fee);
  const handlingFeeAmt = Number(config.handling_fee_amount || 20);

  const baseDeliveryFee = enableDelivery ? deliveryFeeAmt : 0;
  const handlingFeeUnit = enableHandling ? handlingFeeAmt : 0;

  const applySavedAddress = (addr) => {
    setSelectedAddrId(addr.id || '');
    setF(prev => ({
      ...prev,
      phone: accountUser?.phone || normalizePhone10(addr.phone || '') || prev.phone,
      line1: addr.street || addr.line1 || '',
      line2: addr.line2 || '',
      city: addr.city || '',
      state: addr.state || '',
      pincode: String(addr.pincode || '').replace(/\D/g, '').slice(0, 6)
    }));
  };

  const deselectAddress = () => {
    setSelectedAddrId('');
    setF(prev => ({
      ...prev,
      line1: '',
      line2: '',
      city: '',
      state: '',
      pincode: ''
    }));
  };

  const set = k => e => setF({...f, [k]: e.target.value});

  const prepaidDiscountValue = Number(config.prepaid_discount ?? 50);
  const codFeeValue = Number(config.cod_fee ?? config.prepaid_discount ?? 50);
  const prepaidDiscount = mode === 'online' ? prepaidDiscountValue : 0;
  const codFee = mode === 'cod' ? codFeeValue : 0;

  const discount = 0;
  const deliveryFee = enableDelivery ? deliveryFeeAmt : 0;
  const handlingFee = enableHandling ? handlingFeeAmt : 0;
  const giftFee = 0;
  const total = Math.max(0, Math.round(subtotal - discount - prepaidDiscount + deliveryFee + handlingFee + giftFee + codFee));
  const originalTotal = originalSubtotal + baseDeliveryFee + handlingFeeUnit + (mode === 'cod' ? codFeeValue : 0);

  async function place(e) {
    e.preventDefault();
    setMsg('');

    const cleanPhone = normalizePhone10(f.phone);
    if (!f.name || f.name.trim().length < 2 || f.name.length > 60) {
      setMsg('Please enter a valid full name (2 to 60 characters).');
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(f.email.trim())) {
      setMsg('Please enter a valid email address.');
      return;
    }
    if (!/^\d{10}$/.test(cleanPhone)) {
      setMsg('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (!f.line1 || f.line1.trim().length < 5 || f.line1.length > 150) {
      setMsg('Address Line 1 is required (between 5 and 150 characters).');
      return;
    }
    if (!f.city || f.city.trim().length < 2) {
      setMsg('Please enter a valid city name.');
      return;
    }
    if (!f.state) {
      setMsg('Please select your state.');
      return;
    }
    if (!/^\d{6}$/.test(f.pincode.trim())) {
      setMsg('Please enter a valid 6-digit postal pincode.');
      return;
    }

    if (accountUser) {
      setBusy(true);
      await executeOrderPlacement();
      return;
    }

    // Check if entered email already exists / is verified in database
    setBusy(true);
    try {
      const checkRes = await fetch('/api/users/check-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: f.email.trim() })
      });
      const checkData = await checkRes.json();
      if (checkData?.exists) {
        await executeOrderPlacement();
        return;
      }
    } catch (err) {
      console.error('Email check failed:', err);
    } finally {
      setBusy(false);
    }

    setCodeSent(false);
    setOtpDigits(['', '', '', '', '', '']);
    setOtpError('');
    setShowOtpModal(true);
  }

  async function sendEmailOtpOnly() {
    const cleanPhone = normalizePhone10(f.phone);
    if (!f.name || f.name.trim().length < 2) {
      setMsg('Please enter your full name first.');
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(f.email.trim())) {
      setMsg('Please enter a valid email address first.');
      return;
    }
    if (!/^\d{10}$/.test(cleanPhone)) {
      setMsg('Please enter a valid 10-digit mobile number first.');
      return;
    }
    setMsg('');
    setSendingCode(true);
    setOtpError('');
    try {
      const sendRes = await fetch('/api/users/send-code', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({ email: f.email.trim(), purpose: 'checkout' })
      });
      const sendData = await sendRes.json();
      if (!sendRes.ok) {
        setMsg(sendData.error || 'Could not send verification code.');
        setSendingCode(false);
        return;
      }
      setCodeSent(true);
      setSendingCode(false);
    } catch (err) {
      setMsg('Error sending verification code. Please try again.');
      setSendingCode(false);
    }
  }

  async function verifyOtpOnly() {
    if (!otpCode || otpCode.trim().length < 6) {
      setOtpError('Enter the full 6-digit code.');
      return;
    }
    setOtpVerifying(true);
    setOtpError('');
    try {
      const vRes = await fetch('/api/users/verify-code', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({ email: f.email.trim(), code: otpCode.trim(), purpose: 'checkout' })
      });
      const vData = await vRes.json();
      if (!vRes.ok) {
        setOtpError(vData.error || 'Invalid verification code.');
        setOtpVerifying(false);
        return;
      }
      setEmailVerified(true);
      setShowOtpModal(false);
      setOtpVerifying(false);
    } catch (err) {
      setOtpError('Verification failed. Please try again.');
      setOtpVerifying(false);
    }
  }

  async function verifyOtpAndPlace() {
    setOtpVerifying(true);
    setOtpError('');
    try {
      const vRes = await fetch('/api/users/verify-code', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({ email: f.email.trim(), code: otpCode.trim(), purpose: 'checkout' })
      });
      const vData = await vRes.json();
      if (!vRes.ok) {
        setOtpError(vData.error || 'Invalid verification code.');
        setOtpVerifying(false);
        return;
      }
      setEmailVerified(true);
      setShowOtpModal(false);
      setOtpVerifying(false);
      setBusy(true);
      await executeOrderPlacement();
    } catch (err) {
      setOtpError('Verification failed. Please try again.');
      setOtpVerifying(false);
    }
  }

  async function executeOrderPlacement() {
    const cleanPhone = normalizePhone10(f.phone);
    try {
      const res = await fetch('/api/orders/create', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          customer: {name: f.name, email: f.email, phone: cleanPhone},
          address: {line1: f.line1, line2: f.line2, city: f.city, state: f.state, pincode: f.pincode},
          items: checkoutItems.map(i => ({
            id: i.id,
            qty: i.qty,
            name: i.name || i.title,
            price: i.price,
            image: i.image || i.cover_img || i.images?.[0] || i.design_url,
            design_url: i.design_url || i.image || i.cover_img,
            custom_order_id: i.custom_order_id
          })),
          mode
        })
      });

      const j = await res.json();

      if (!res.ok) {
        setMsg(j.error || 'Could not place order');
        setBusy(false);
        return;
      }

      window.dispatchEvent(new Event('bm2-auth-change'));

      const done = () => {
        trackPurchase(total, j.number || j.id, checkoutItems);
        setIsCodOrder(mode === 'cod');
        setRedirecting(true);
        if (isBuyNowMode) {
          clearBuyNow();
        } else {
          removeItemsByKey(checkoutItems.map(i => i.cartKey || i.id));
        }
        try {
          sessionStorage.removeItem('checkout_session_time');
        } catch {}

        const targetOrderUrl = `/order/${j.id}${j.token ? `?token=${encodeURIComponent(j.token)}` : ''}`;
        try {
          window.location.replace(targetOrderUrl);
        } catch {
          r.replace(targetOrderUrl);
        }
      };

      if (mode === 'cod') return done();

      if (typeof window === 'undefined' || !window.Razorpay) {
        setMsg('Razorpay payment script is still loading. Please try again in a second.');
        setBusy(false);
        return;
      }

      new window.Razorpay({
        key: j.key,
        amount: j.amount,
        currency: 'INR',
        order_id: j.razorpay_order_id,
        name: 'BM2 Sipware',
        prefill: {name: f.name, email: f.email, contact: `+91${cleanPhone}`},
        handler: async p => {
          const v = await fetch('/api/orders/verify', {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({id: j.id, ...p})
          });
          if (v.ok) {
            done();
          } else {
            setMsg('Payment verification failed. If money was deducted, contact us with order ' + j.number);
            setBusy(false);
            fetch('/api/orders/payment-failed', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ id: j.id, reason: 'Payment verification failed' })
            }).catch(() => {});
          }
        },
        modal: {
          ondismiss: () => {
            setBusy(false);
            setMsg('Payment not completed. Your order has been saved as pending. You can complete your payment anytime from your Account page under Orders.');
            fetch('/api/orders/payment-failed', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ id: j.id, reason: 'Payment window was closed before completion' })
            }).catch(() => {});
          }
        }
      }).open();

    } catch (err) {
      setMsg('Network error while placing order. Please try again.');
      setBusy(false);
    }
  }

  if (!mounted) {
    return <Loading />;
  }

  if (redirecting) {
    const isCod = isCodOrder;
    return (
      <div className="ck-overlay ck-state" role="status" aria-live="polite">
        <CheckoutStyles />
        <div className="ck-overlay-card ck-success-card">
          <div className="ck-success-icon">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#059669" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
              <polyline className="ck-success-tick" points="20 6 9 17 4 12" />
            </svg>
          </div>
          <h2>{isCod ? 'Order Placed Successfully!' : 'Order Placed & Payment Successful!'}</h2>
          <p>{isCod ? 'Processing your Cash on Delivery order and syncing fulfillment…' : 'Payment verified successfully, generating order confirmation and syncing fulfillment…'}</p>
          <div className="ck-loader-bar"><span /></div>
        </div>
      </div>
    );
  }

  if (!checkoutItems.length) {
    return (
      <div className="wrap ct-wrap ct-wrap-empty">
        <CheckoutStyles />
        <div className="ct-empty">
          <div className="ct-empty-icon">
            <svg width="46" height="46" viewBox="0 0 24 24" fill="none" stroke="var(--blue)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M17 8h1a4 4 0 1 1 0 8h-1"></path>
              <path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V8z"></path>
              <line x1="6" y1="2" x2="6" y2="4"></line>
              <line x1="10" y1="2" x2="10" y2="4"></line>
              <line x1="14" y1="2" x2="14" y2="4"></line>
            </svg>
          </div>

          <span className="ct-pill" style={{display: 'inline-flex', alignItems: 'center', gap: 6, padding: '8px 18px', borderRadius: 99, background: 'rgba(255,255,255,0.15)', color: '#fff', fontSize: '0.86rem', fontWeight: 700, marginBottom: 20}}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#bff3d4" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3l1.91 5.8 5.8 1.91-5.8 1.91L12 18.42l-1.91-5.8-5.8-1.91 5.8-1.91L12 3z"></path></svg>
            No Items Selected for Checkout
          </span>

          <h1 style={{fontSize: 'clamp(2rem, 4vw, 2.8rem)', fontWeight: 800, color: '#fff', margin: '0 0 14px', letterSpacing: '-0.03em'}}>
            Your checkout bag is currently empty
          </h1>

          <p style={{fontSize: '1.02rem', color: 'rgba(255,255,255,0.85)', maxWidth: '48ch', margin: '0 auto 32px', lineHeight: 1.6}}>
            Explore our handcrafted original art mugs, insulated bottles, and custom printed drinkware or go back to your cart.
          </p>

          <div style={{display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap'}}>
            <button className="btn" onClick={() => r.push('/cart')} style={{padding: '14px 28px', borderRadius: 99, background: '#bff3d4', color: '#121e4d', fontWeight: 800, border: 'none', cursor: 'pointer'}}>
              Go to Cart &rarr;
            </button>

            <button className="btn ghost" onClick={() => r.push('/shop')} style={{padding: '14px 28px', borderRadius: 99, background: 'transparent', color: '#fff', border: '1.5px solid rgba(255,255,255,0.3)', fontWeight: 800, cursor: 'pointer'}}>
              Browse Shop &rarr;
            </button>
          </div>
        </div>
      </div>
    );
  }

  const codBlocked = mode === 'cod' && count > 2;

  return (
    <>
      <Script src="https://checkout.razorpay.com/v1/checkout.js" />
      <CheckoutStyles />

      {busy && (
        <div className="ck-overlay" role="status" aria-live="polite">
          <div className="ck-overlay-card">
            <div className="ck-loader-orb" aria-hidden="true">
              <svg className="ck-loader-ring" viewBox="0 0 84 84" width="84" height="84" fill="none">
                <circle cx="42" cy="42" r="37" stroke="rgba(36, 60, 143, 0.12)" strokeWidth="4" />
                <path d="M42 5 A37 37 0 0 1 79 42" stroke="var(--blue)" strokeWidth="4.5" strokeLinecap="round" />
                <path d="M42 79 A37 37 0 0 1 12 64" stroke="#10b981" strokeWidth="4" strokeLinecap="round" />
              </svg>
              <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="var(--blue)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="11" width="18" height="11" rx="3" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                <circle cx="12" cy="16.5" r="1.2" fill="var(--blue)" />
              </svg>
            </div>
            <h3>{mode === 'cod' ? 'Processing your COD order…' : 'Processing your order & payment…'}</h3>
            <p>Please do not refresh or close this window while we secure your order.</p>
            <div className="ck-loader-bar"><span /></div>
          </div>
        </div>
      )}

      {/* Datalists for City & State Autocomplete */}
      <datalist id="indian-cities">
        {POPULAR_CITIES.map(c => <option key={c} value={c} />)}
      </datalist>
      <datalist id="indian-states">
        {INDIAN_STATES.map(s => <option key={s} value={s} />)}
      </datalist>

      <div className="ck-page">
        <div className="wrap checkout-container ck-wrap">

          {/* Page Title Header Card */}
          <CheckoutHeader tm={tm} ts={ts} lowTime={lowTime} isBuyNow={isBuyNowMode} />

          {/* 2-column flexible-height layout */}
          <form onSubmit={place} className="ck-grid">

            {/* LEFT COLUMN */}
            <div className="ck-col">

              {/* Contact & Shipping Address */}
              <div className="ck-card">
                <CardHead icon={<IconPin />}>Contact &amp; Shipping Address</CardHead>

                {savedAddresses.length > 0 && (
                  <div className="ck-saved-addr-sec">
                    <div className="ck-saved-addr-head">
                      <span>Delivery Location Preference:</span>
                      <Link href="/account?tab=addresses&return=/checkout" className="ck-manage-link">+ Manage in Account</Link>
                    </div>

                    {/* Mode Switcher Tabs with SVG Icons */}
                    <div className="ck-addr-mode-switch">
                      <button
                        type="button"
                        className={'ck-mode-tab' + (addrMode === 'saved' ? ' is-active' : '')}
                        onClick={() => {
                          setAddrMode('saved');
                          if (!selectedAddrId && savedAddresses.length > 0) {
                            const def = savedAddresses.find(a => a.isDefault) || savedAddresses[0];
                            if (def) applySavedAddress(def);
                          }
                        }}
                      >
                        <span style={{display: 'inline-flex', alignItems: 'center', gap: 6}}>
                          <IconMapPin size={14} color={addrMode === 'saved' ? 'var(--blue)' : 'var(--mute)'} />
                          Saved Address Tag
                        </span>
                      </button>
                      <button
                        type="button"
                        className={'ck-mode-tab' + (addrMode === 'manual' ? ' is-active' : '')}
                        onClick={() => {
                          setAddrMode('manual');
                          deselectAddress();
                        }}
                      >
                        <span style={{display: 'inline-flex', alignItems: 'center', gap: 6}}>
                          <IconPen size={14} color={addrMode === 'manual' ? 'var(--blue)' : 'var(--mute)'} />
                          Enter Manually
                        </span>
                      </button>
                    </div>

                    {/* Sleek Custom Dropdown Selector - Only visible in 'saved' mode */}
                    {addrMode === 'saved' && (
                      <div className="ck-addr-select-row">
                        <div className="ck-custom-dropdown-wrap" style={{position: 'relative', width: '100%'}}>
                          <button
                            type="button"
                            className={'ck-custom-dropdown-trigger' + (customDropdownOpen ? ' is-open' : '') + (selectedAddrId ? ' is-selected' : '')}
                            onClick={() => setCustomDropdownOpen(!customDropdownOpen)}
                          >
                            <span style={{display: 'flex', alignItems: 'center', gap: 8, minWidth: 0, flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap'}}>
                              {selectedAddrId ? (
                                (() => {
                                  const sel = savedAddresses.find(a => (a.id || '') === selectedAddrId);
                                  if (!sel) return <span>Select Saved Address...</span>;
                                  return (
                                    <>
                                      <span style={{fontWeight: 800, color: 'var(--blue)', display: 'inline-flex', alignItems: 'center', gap: 6}}>
                                        <IconTag size={14} color="var(--blue)" />
                                        {sel.tag || 'Saved Address'}
                                      </span>
                                      {sel.isDefault && <span className="ck-def-badge">DEFAULT</span>}
                                      <span style={{fontSize: '0.82rem', color: 'var(--mute)', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap'}}>
                                        - {sel.street || sel.line1}, {sel.city}
                                      </span>
                                    </>
                                  );
                                })()
                              ) : (
                                <span style={{color: 'var(--mute)', fontWeight: 600}}>
                                  Select a Saved Address Tag...
                                </span>
                              )}
                            </span>
                            <span className="ck-dropdown-arrow" style={{transform: customDropdownOpen ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s ease'}}>
                              ▼
                            </span>
                          </button>

                          {customDropdownOpen && (
                            <>
                              <div className="ck-dropdown-backdrop" onClick={() => setCustomDropdownOpen(false)} />
                              <div className="ck-custom-dropdown-menu">
                                <div className="ck-dropdown-section-title">Saved Address Tags ({savedAddresses.length})</div>
                                {savedAddresses.map((addr, idx) => {
                                  const active = selectedAddrId && addr.id === selectedAddrId;
                                  return (
                                    <div
                                      key={addr.id || idx}
                                      className={'ck-dropdown-item' + (active ? ' is-active' : '')}
                                      onClick={() => {
                                        applySavedAddress(addr);
                                        setCustomDropdownOpen(false);
                                      }}
                                    >
                                      <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 2}}>
                                        <div style={{fontWeight: 800, fontSize: '0.88rem', color: 'var(--ink)', display: 'flex', alignItems: 'center', gap: 6}}>
                                          <IconTag size={14} color="var(--blue)" />
                                          <span>{addr.tag || `Address #${idx + 1}`}</span>
                                          {addr.isDefault && <span className="ck-def-badge">DEFAULT</span>}
                                        </div>
                                        {active && <span className="ck-selected-pill">✓ Active</span>}
                                      </div>
                                      <div style={{fontSize: '0.8rem', color: 'var(--mute)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>
                                        {addr.street || addr.line1}, {addr.city}, {addr.state} - {addr.pincode}
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                <div className="form ck-form">
                  <input
                    required
                    placeholder="Full name"
                    value={f.name}
                    onChange={set('name')}
                  />

                  <div className="f2">
                    <div className="ck-email-wrap">
                      <input
                        required
                        type="email"
                        placeholder="Email address"
                        value={f.email}
                        onChange={e => setF({ ...f, email: e.target.value })}
                      />
                      <span className="ck-email-info" title="A verification code will be sent to this email before payment.">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <circle cx="12" cy="12" r="10"></circle>
                          <line x1="12" y1="16" x2="12" y2="12"></line>
                          <line x1="12" y1="8" x2="12.01" y2="8"></line>
                        </svg>
                      </span>
                    </div>

                    {/* Mobile Input with fixed +91 prefix */}
                    <div className="ck-phone">
                      <span>+91</span>
                      <input
                        required
                        type="tel"
                        pattern="[0-9]{10}"
                        maxLength={10}
                        placeholder="Mobile (10 digits)"
                        value={f.phone}
                        onChange={e => setF({...f, phone: e.target.value.replace(/\D/g, '').slice(0, 10)})}
                      />
                    </div>
                  </div>

                  <div style={{position: 'relative', width: '100%'}}>
                    <input
                      required
                      maxLength={150}
                      placeholder="Address line 1 (House No, Building, Street)"
                      value={f.line1}
                      onChange={set('line1')}
                    />
                    {f.line1.length > 100 && (
                      <span style={{position: 'absolute', right: 14, top: 14, fontSize: '0.74rem', color: f.line1.length >= 150 ? '#dc2626' : 'var(--mute)', fontWeight: 700, pointerEvents: 'none'}}>
                        {f.line1.length}/150
                      </span>
                    )}
                  </div>

                  <div style={{position: 'relative', width: '100%'}}>
                    <input
                      maxLength={150}
                      placeholder="Address line 2 (Area, Landmark - optional)"
                      value={f.line2}
                      onChange={set('line2')}
                    />
                    {f.line2.length > 100 && (
                      <span style={{position: 'absolute', right: 14, top: 14, fontSize: '0.74rem', color: f.line2.length >= 150 ? '#dc2626' : 'var(--mute)', fontWeight: 700, pointerEvents: 'none'}}>
                        {f.line2.length}/150
                      </span>
                    )}
                  </div>

                  {/* City and State */}
                  <div className="f2">
                    {/* Custom Searchable City Dropdown */}
                    <div style={{position: 'relative', width: '100%'}}>
                      <button
                        type="button"
                        className="ck-custom-dropdown-trigger"
                        onClick={() => setCityDropdownOpen(!cityDropdownOpen)}
                        style={{width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: '#f8f9fd', border: '1.5px solid #e6e9f2', borderRadius: 16, padding: '13px 16px', fontSize: '0.95rem', fontWeight: 600, color: f.city ? '#0f172a' : 'var(--mute)', cursor: 'pointer', fontFamily: 'inherit'}}
                      >
                        <span>{f.city || 'Select City...'}</span>
                        <span style={{transform: cityDropdownOpen ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s', display: 'inline-flex', alignItems: 'center'}}>
                          <IconChevronDown size={16} color="var(--blue)" />
                        </span>
                      </button>

                      {cityDropdownOpen && (
                        <>
                          <div className="ck-dropdown-backdrop" onClick={() => setCityDropdownOpen(false)} />
                          <div className="ck-custom-dropdown-menu" style={{maxHeight: 260, overflowY: 'auto'}}>
                            <div style={{padding: '8px 12px', borderBottom: '1px solid #e2e8f0', position: 'sticky', top: 0, background: '#fff', zIndex: 2}}>
                              <input
                                type="text"
                                placeholder="Search or type city..."
                                value={citySearch}
                                onChange={e => setCitySearch(e.target.value)}
                                onClick={e => e.stopPropagation()}
                                style={{width: '100%', padding: '8px 12px', borderRadius: 10, border: '1px solid #cbd5e1', fontSize: '0.88rem', outline: 'none'}}
                              />
                            </div>
                            {citySearch.trim() && !POPULAR_CITIES.some(c => c.toLowerCase() === citySearch.trim().toLowerCase()) && (
                              <div
                                className="ck-dropdown-item"
                                style={{fontWeight: 700, color: 'var(--blue)'}}
                                onClick={() => {
                                  setF({...f, city: citySearch.trim()});
                                  setCityDropdownOpen(false);
                                  setCitySearch('');
                                }}
                              >
                                <span>+ Use "{citySearch.trim()}"</span>
                              </div>
                            )}
                            {POPULAR_CITIES.filter(c => c.toLowerCase().includes(citySearch.toLowerCase())).map(ct => (
                              <div
                                key={ct}
                                className={'ck-dropdown-item' + (f.city === ct ? ' is-active' : '')}
                                onClick={() => {
                                  setF({...f, city: ct});
                                  setCityDropdownOpen(false);
                                  setCitySearch('');
                                }}
                              >
                                <span>{ct}</span>
                                {f.city === ct && <span className="ck-selected-pill">✓</span>}
                              </div>
                            ))}
                          </div>
                        </>
                      )}
                    </div>

                    {/* Custom Searchable State Dropdown */}
                    <div style={{position: 'relative', width: '100%'}}>
                      <button
                        type="button"
                        className="ck-custom-dropdown-trigger"
                        onClick={() => setStateDropdownOpen(!stateDropdownOpen)}
                        style={{width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: '#f8f9fd', border: '1.5px solid #e6e9f2', borderRadius: 16, padding: '13px 16px', fontSize: '0.95rem', fontWeight: 600, color: f.state ? '#0f172a' : 'var(--mute)', cursor: 'pointer', fontFamily: 'inherit'}}
                      >
                        <span>{f.state || 'Select State...'}</span>
                        <span style={{transform: stateDropdownOpen ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s', display: 'inline-flex', alignItems: 'center'}}>
                          <IconChevronDown size={16} color="var(--blue)" />
                        </span>
                      </button>

                      {stateDropdownOpen && (
                        <>
                          <div className="ck-dropdown-backdrop" onClick={() => setStateDropdownOpen(false)} />
                          <div className="ck-custom-dropdown-menu" style={{maxHeight: 260, overflowY: 'auto'}}>
                            <div style={{padding: '8px 12px', borderBottom: '1px solid #e2e8f0', position: 'sticky', top: 0, background: '#fff', zIndex: 2}}>
                              <input
                                type="text"
                                placeholder="Search state..."
                                value={stateSearch}
                                onChange={e => setStateSearch(e.target.value)}
                                onClick={e => e.stopPropagation()}
                                style={{width: '100%', padding: '8px 12px', borderRadius: 10, border: '1px solid #cbd5e1', fontSize: '0.88rem', outline: 'none'}}
                              />
                            </div>
                            {INDIAN_STATES.filter(s => s.toLowerCase().includes(stateSearch.toLowerCase())).map(st => (
                              <div
                                key={st}
                                className={'ck-dropdown-item' + (f.state === st ? ' is-active' : '')}
                                onClick={() => {
                                  setF({...f, state: st});
                                  setStateDropdownOpen(false);
                                  setStateSearch('');
                                }}
                              >
                                <span>{st}</span>
                                {f.state === st && <span className="ck-selected-pill">✓</span>}
                              </div>
                            ))}
                          </div>
                        </>
                      )}
                    </div>
                  </div>

                  <input
                    required
                    pattern="[0-9]{6}"
                    maxLength={6}
                    placeholder="Pincode (6 digits)"
                    value={f.pincode}
                    onChange={e => setF({...f, pincode: e.target.value.replace(/\D/g, '').slice(0, 6)})}
                  />
                </div>
              </div>

              {/* Payment Method */}
              <div className="ck-card">
                <CardHead icon={<IconWallet />}>Payment Method</CardHead>

                <div className="ck-opts">

                  {/* Prepaid Option */}
                  <label className={'ck-opt' + (mode === 'online' ? ' on' : '')}>
                    <input
                      type="radio"
                      name="paymentMode"
                      checked={mode === 'online'}
                      onChange={() => setMode('online')}
                    />
                    <span className="ck-ico"><IconCreditCard size={18} color="var(--blue)" /></span>
                    <span className="ck-opt-txt">
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                        <b>Pay Online (Prepaid)</b>
                        {prepaidDiscountValue > 0 && (
                          <span style={{ fontSize: '0.72rem', fontWeight: 800, background: '#d1fae5', color: '#065f46', padding: '2px 8px', borderRadius: 99 }}>
                            Save ₹{prepaidDiscountValue} extra
                          </span>
                        )}
                      </div>
                      <small>UPI, Cards, Netbanking — Save ₹{prepaidDiscountValue} extra on instant payment</small>
                    </span>
                    {mode === 'online' ? (
                      <span className="ck-check-badge">✓</span>
                    ) : (
                      <span className="ck-uncheck-badge" />
                    )}
                  </label>

                  {/* COD Option */}
                  <label className={'ck-opt' + (mode === 'cod' ? ' on' : '')}>
                    <input
                      type="radio"
                      name="paymentMode"
                      checked={mode === 'cod'}
                      onChange={() => setMode('cod')}
                    />
                    <span className="ck-ico"><IconCash size={18} color="var(--blue)" /></span>
                    <span className="ck-opt-txt">
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                        <b>Cash on Delivery (COD)</b>
                        {codFeeValue > 0 && (
                          <span style={{ fontSize: '0.72rem', fontWeight: 800, background: '#fef3c7', color: '#92400e', padding: '2px 8px', borderRadius: 99 }}>
                            +₹{codFeeValue} COD Fee
                          </span>
                        )}
                      </div>
                      <small>Pay cash upon delivery (+₹{codFeeValue} extra COD charge applied)</small>
                    </span>
                    {mode === 'cod' ? (
                      <span className="ck-check-badge">✓</span>
                    ) : (
                      <span className="ck-uncheck-badge" />
                    )}
                  </label>

                </div>

                {/* COD Item Count Limit Warning */}
                {codBlocked && (
                  <div className="ck-warn">
                    <IconAlert size={18} color="#DC2626" /> Cash on Delivery (COD) is available for up to 2 items only. Please select Online (Prepaid) for orders with 3 or more items.
                  </div>
                )}

                {/* Launch Offer Notice (Always shown for both Prepaid & COD) */}
                <div style={{ background: 'linear-gradient(135deg, rgba(245,158,11,0.08) 0%, rgba(217,119,6,0.06) 100%)', border: '1.5px solid rgba(245,158,11,0.3)', borderRadius: 14, padding: '12px 16px', marginTop: 14, fontSize: '0.84rem', color: '#92400e', display: 'flex', alignItems: 'flex-start', gap: 10, lineHeight: 1.5 }}>
                  <span style={{ fontSize: '1.2rem', lineHeight: 1 }}>⚡</span>
                  <div>
                    <b style={{ display: 'block', marginBottom: 2, color: '#b45309' }}>Limited-Time Launch Offer:</b>
                    Delivery fees ({inr(deliveryFeeAmt)}) and Handling charges ({inr(handlingFeeAmt)}) are <b>100% FREE</b> on all orders (Prepaid &amp; COD) for this launch period only! Regular delivery &amp; handling fees will apply after the launch window.
                  </div>
                </div>
              </div>

            </div>

            {/* RIGHT COLUMN */}
            <div className="ck-col">


              {/* Order Summary + Pay CTA */}
              <div className="ck-card ck-summary">
                <div>
                  <CardHead icon={<IconReceipt />}>Order Summary</CardHead>

                  {/* Cart Items List */}
                  <div className="ck-items">
                    {checkoutItems.map(i => (
                      <div key={i.cartKey || i.id} className="ck-item">
                        <div className="ck-item-l">
                          {(i.image || i.cover_img || i.design_url) && (
                            <Img
                              src={i.image || i.cover_img || i.design_url}
                              alt={i.name}
                              style={{width: 40, height: 40, objectFit: 'cover', borderRadius: 8, flexShrink: 0}}
                            />
                          )}
                          <div className="ck-item-t">
                            <div className="ck-item-n">{i.name}</div>
                            <div className="ck-item-q">Qty: {i.qty}</div>
                          </div>
                        </div>
                        <div className="ck-item-p" style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 2 }}>
                          <span style={{ fontWeight: 800, color: 'var(--blue)' }}>{inr(i.price * i.qty)}</span>
                          {((i.original_price || (i.price + config.gen_discount + config.sale_discount)) > i.price) && (
                            <s style={{ color: 'var(--mute)', fontSize: '0.82rem', fontWeight: 600 }}>
                              {inr((i.original_price || (i.price + config.gen_discount + config.sale_discount)) * i.qty)}
                            </s>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Savings Offer Card Component */}
                  {totalSavings > 0 && (
                    <SavingsOfferCard
                      totalSavings={totalSavings}
                      originalSubtotal={originalSubtotal}
                      everydaySavingsTotal={everydaySavingsTotal}
                      saleSavingsTotal={saleSavingsTotal}
                      bulkDiscountTotal={bulkDiscountTotal}
                      prepaidDiscount={prepaidDiscountValue}
                      isOnline={mode === 'online'}
                      saleTitle={config?.sale_title || 'Christmas Special'}
                      reviewCashback={config?.review_cashback || 50}
                      dealsUrl="/deals"
                    />
                  )}

                  {/* Price Breakdown */}
                  <div key={mode} className="ck-lines ck-mode-anim">
                    <div className="line">
                      <span className="k">Item Total (MRP)</span>
                      <span className="v">{inr(originalSubtotal)}</span>
                    </div>

                    {totalSavings > 0 && (
                      <div className="line" style={{ color: '#059669', fontWeight: 600 }}>
                        <span className="k">{config?.sale_title || 'Christmas Special'}</span>
                        <span className="v">-{inr(totalSavings)}</span>
                      </div>
                    )}

                    <div className="line">
                      <span className="k">Delivery Fee</span>
                      <span className="v">
                        {enableDelivery ? (
                          <span style={{fontWeight: 700}}>{inr(deliveryFeeAmt)}</span>
                        ) : (
                          <>
                            <s style={{color: 'var(--mute)', marginRight: 6}}>{inr(deliveryFeeAmt)}</s>
                            <span style={{color: '#059669', fontWeight: 700}}>FREE</span>
                          </>
                        )}
                      </span>
                    </div>

                    <div className="line">
                      <span className="k">Handling Charge</span>
                      <span className="v">
                        {enableHandling ? (
                          <span style={{fontWeight: 700}}>{inr(handlingFeeAmt)}</span>
                        ) : (
                          <>
                            <s style={{color: 'var(--mute)', marginRight: 6}}>{inr(handlingFeeAmt)}</s>
                            <span style={{color: '#059669', fontWeight: 700}}>FREE</span>
                          </>
                        )}
                      </span>
                    </div>

                    {mode === 'online' && prepaidDiscountValue > 0 && (
                      <div className="line" style={{ color: '#059669', fontWeight: 600 }}>
                        <span className="k">Prepaid Payment Discount</span>
                        <span className="v">-{inr(prepaidDiscountValue)}</span>
                      </div>
                    )}

                    {mode === 'cod' && codFeeValue > 0 && (
                      <div className="line" style={{ color: '#d97706', fontWeight: 600 }}>
                        <span className="k">COD Convenience Charge</span>
                        <span className="v">+{inr(codFeeValue)}</span>
                      </div>
                    )}


                    <div className="line tot ck-total">
                      <span>Total Amount</span>
                      <span>
                        {originalTotal > total && (
                          <s style={{color: 'var(--mute)', fontSize: '0.92rem', fontWeight: 600, marginRight: 8}}>{inr(originalTotal)}</s>
                        )}
                        <strong style={{color: 'var(--blue)', fontSize: '1.2rem'}}>{inr(total)}</strong>
                      </span>
                    </div>
                  </div>

                  {/* Launch Offer Notice moved to Payment Method card */}
                </div>

                {/* Error message banner */}
                {msg && (
                  <div className="ck-warn" role="alert" style={{marginTop: 0, display: 'grid', gap: 8}}>
                    <div style={{display: 'flex', alignItems: 'center', gap: 8}}>
                      <IconAlert size={18} color="#DC2626" /> <span>{msg}</span>
                    </div>
                    {msg.includes('pending') && (
                      <div>
                        <Link href="/account?tab=orders" className="btn" style={{padding: '6px 16px', fontSize: '0.84rem', borderRadius: 99, background: '#121e4d', color: '#fff', textDecoration: 'none', display: 'inline-block'}}>
                          Go to Account Orders &rarr;
                        </Link>
                      </div>
                    )}
                  </div>
                )}

                {/* Submit CTA Button & Security Badge */}
                <div>
                  <button
                    key={'btn-' + mode}
                    type="submit"
                    className="btn ck-pay ck-mode-anim"
                    disabled={busy || codBlocked}
                  >
                    {busy
                      ? 'Processing…'
                      : mode === 'cod'
                      ? `Place COD Order (${inr(total)})`
                      : `Pay ${inr(total)}`}
                  </button>

                  <div className="ck-secure">
                    <IconShieldCheck size={16} color="var(--blue)" />
                    <span>Secure &amp; Encrypted Checkout</span>
                  </div>
                </div>
              </div>

            </div>

          </form>
        </div>
      </div>

      {showOtpModal && (
        <div className="ck-overlay" role="dialog" aria-modal="true">
          <div className="ck-overlay-card" style={{maxWidth: 440, width: '100%', padding: '32px 30px', borderRadius: 28, textAlign: 'center', boxSizing: 'border-box', overflow: 'hidden'}}>

            {/* Top Verification Icon */}
            <div style={{width: 52, height: 52, borderRadius: '50%', background: 'rgba(36, 60, 143, 0.08)', color: 'var(--blue)', display: 'grid', placeItems: 'center', margin: '0 auto 14px'}}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
                <polyline points="22,6 12,13 2,6"></polyline>
              </svg>
            </div>

            <h3 style={{fontSize: '1.35rem', fontWeight: 900, color: 'var(--ink)', marginBottom: 4, letterSpacing: '-0.02em'}}>Verify Your Email</h3>
            <p style={{fontSize: '0.9rem', color: '#64748b', fontWeight: 600, marginBottom: 20}}>One quick step before completing your order.</p>

            {!codeSent ? (
              <div style={{display: 'grid', gap: 20, width: '100%', textAlign: 'center'}}>
                <p style={{color: '#475569', fontSize: '0.95rem', lineHeight: 1.6, margin: 0}}>
                  A 6-digit confirmation code will be sent to <span style={{display: 'inline-block', background: '#f1f5f9', padding: '2px 8px', borderRadius: 8, fontWeight: 800, color: 'var(--ink)'}}>{f.email}</span> to verify and complete your checkout.
                </p>

                {otpError && (
                  <span style={{color: '#dc2626', fontSize: '0.82rem', fontWeight: 700, display: 'block', textAlign: 'center'}}>
                    {otpError}
                  </span>
                )}

                <div style={{display: 'grid', gap: 10, marginTop: 4}}>
                  <button
                    type="button"
                    disabled={sendingCode}
                    onClick={sendEmailOtpOnly}
                    className="btn"
                    style={{width: '100%', padding: '14px 20px', borderRadius: 99, fontWeight: 800, fontSize: '0.95rem', opacity: sendingCode ? 0.7 : 1, textAlign: 'center'}}
                  >
                    {sendingCode ? 'Sending...' : 'Send Verification Code'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowOtpModal(false);
                      setCodeSent(false);
                      setOtpDigits(['', '', '', '', '', '']);
                      setOtpError('');
                    }}
                    style={{width: '100%', padding: '12px 18px', borderRadius: 99, background: '#f1f5f9', color: '#475569', border: 0, fontWeight: 700, cursor: 'pointer', fontSize: '0.9rem', textAlign: 'center'}}
                  >
                    &larr; Back to Checkout
                  </button>
                </div>

                <div style={{textAlign: 'center', fontSize: '0.78rem', color: '#94a3b8', fontWeight: 600, marginTop: 2, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6}}>
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" style={{color: '#94a3b8'}}>
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                    <path d="M7 11V7a5 5 0 0110 0v4"></path>
                  </svg>
                  <span>Your email helps us keep your order secure.</span>
                </div>
              </div>
            ) : (
              <div style={{display: 'grid', gap: 16, width: '100%', textAlign: 'left'}}>
                <p style={{color: '#475569', fontSize: '0.92rem', lineHeight: 1.5, margin: 0, textAlign: 'center'}}>
                  A 6-digit verification code has been sent to <span style={{display: 'inline-block', background: '#f1f5f9', padding: '2px 8px', borderRadius: 8, fontWeight: 800, color: 'var(--ink)'}}>{f.email}</span>. Please enter the code below to complete your order.
                </p>

                <div>
                  <div style={{display: 'flex', gap: 8, justifyContent: 'center'}}>
                    {otpDigits.map((digit, idx) => (
                      <input
                        key={idx}
                        ref={el => otpRefs.current[idx] = el}
                        type="text"
                        inputMode="numeric"
                        maxLength={1}
                        value={digit}
                        onChange={e => handleOtpChange(idx, e.target.value)}
                        onKeyDown={e => handleOtpKeyDown(idx, e.key)}
                        onPaste={e => handleOtpPaste(e, idx)}
                        style={{
                          width: 44,
                          height: 50,
                          borderRadius: 12,
                          border: '1.5px solid ' + (digit ? 'var(--blue)' : 'var(--line)'),
                          background: '#fff',
                          fontSize: '1.3rem',
                          fontWeight: 800,
                          textAlign: 'center',
                          color: 'var(--ink)',
                          outline: 'none',
                          boxShadow: digit ? '0 0 0 3px rgba(36,60,143,0.12)' : 'none',
                          transition: 'all 0.15s ease'
                        }}
                        autoFocus={idx === 0}
                      />
                    ))}
                  </div>

                  {showSpamTip && (
                    <div style={{ background: '#f8fafc', border: '1.5px solid #e2e8f0', borderRadius: 14, padding: '12px 14px', display: 'flex', alignItems: 'flex-start', gap: 10, textAlign: 'left', fontSize: '0.81rem', color: '#475569', marginTop: 14, position: 'relative' }}>
                      <div style={{width: 24, height: 24, borderRadius: '50%', background: 'rgba(36,60,143,0.08)', color: 'var(--blue)', display: 'grid', placeItems: 'center', flexShrink: 0, marginTop: 1}}>
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
                          <polyline points="22,6 12,13 2,6"></polyline>
                        </svg>
                      </div>
                      <div style={{flex: 1, lineHeight: 1.4}}>
                        <strong style={{color: 'var(--ink)', display: 'block', marginBottom: 2}}>Didn't receive the email?</strong>
                        Please check your <b>spam / junk folder</b> or promotions tab. It usually arrives within 10–15 seconds.
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowSpamTip(false)}
                        style={{background: 'none', border: 0, color: '#94a3b8', cursor: 'pointer', fontSize: '1.1rem', fontWeight: 700, padding: 0, lineHeight: 1, flexShrink: 0}}
                        title="Dismiss"
                      >
                        &times;
                      </button>
                    </div>
                  )}

                  {otpError && (
                    <span style={{color: '#dc2626', fontSize: '0.82rem', fontWeight: 700, marginTop: 8, display: 'block', textAlign: 'center'}}>
                      {otpError}
                    </span>
                  )}
                </div>

                <div style={{display: 'grid', gap: 10, marginTop: 4}}>
                  <button
                    type="button"
                    disabled={otpVerifying || otpCode.length < 6}
                    onClick={verifyOtpAndPlace}
                    className="btn"
                    style={{width: '100%', padding: '14px 20px', borderRadius: 99, fontWeight: 800, fontSize: '0.95rem', opacity: otpCode.length < 6 ? 0.6 : 1, textAlign: 'center'}}
                  >
                    {otpVerifying ? 'Verifying...' : 'Verify & Place Order'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowOtpModal(false);
                      setCodeSent(false);
                      setOtpDigits(['', '', '', '', '', '']);
                      setOtpError('');
                    }}
                    style={{width: '100%', padding: '12px 18px', borderRadius: 99, background: '#f1f5f9', color: '#475569', border: 0, fontWeight: 700, cursor: 'pointer', fontSize: '0.9rem', textAlign: 'center'}}
                  >
                    &larr; Back to Checkout
                  </button>
                </div>

                <div style={{textAlign: 'center', fontSize: '0.78rem', color: '#94a3b8', fontWeight: 600, marginTop: 2, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6}}>
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" style={{color: '#94a3b8'}}>
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                    <path d="M7 11V7a5 5 0 0110 0v4"></path>
                  </svg>
                  <span>Your email helps us keep your order secure.</span>
                </div>
              </div>
            )}

          </div>
        </div>
      )}

      {sessionExpired && (
        <div className="ck-overlay" role="dialog" aria-modal="true">
          <div className="ck-overlay-card" style={{maxWidth: 380, textAlign: 'center'}}>
            <div style={{width: 60, height: 60, borderRadius: '50%', background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', display: 'grid', placeItems: 'center', marginBottom: 4}}>
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="13" r="8"></circle>
                <path d="M12 9v4l2.5 2"></path>
                <path d="M9.5 2h5"></path>
              </svg>
            </div>
            <h3>Session Expired</h3>
            <p>Your secure checkout session has timed out. Click below to renew your session and continue payment.</p>
            <button
              type="button"
              className="btn ck-pay"
              style={{marginTop: 10}}
              onClick={() => {
                const newTime = 900;
                setTimeLeft(newTime);
                setSessionExpired(false);
                try {
                  sessionStorage.setItem('checkout_session_time', String(newTime));
                } catch {}
              }}
            >
              Renew Session &amp; Continue &rarr;
            </button>
          </div>
        </div>
      )}

      {leaveConfirmTarget && (
        <div className="ck-overlay" role="dialog" aria-modal="true">
          <div className="ck-overlay-card" style={{ maxWidth: 420, textAlign: 'center' }}>
            <div style={{
              width: 64,
              height: 64,
              borderRadius: '50%',
              background: 'rgba(245, 158, 11, 0.12)',
              color: '#d97706',
              display: 'grid',
              placeItems: 'center',
              marginBottom: 4
            }}>
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                <line x1="12" y1="9" x2="12" y2="13" />
                <line x1="12" y1="17" x2="12.01" y2="17" />
              </svg>
            </div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--ink)' }}>Leave Checkout?</h3>
            <p style={{ color: 'var(--mute)', fontSize: '0.92rem', lineHeight: 1.5, margin: 0 }}>
              Are you sure you want to leave this page? Your secure checkout session will reset.
            </p>
            <div style={{ display: 'flex', gap: 12, width: '100%', marginTop: 8 }}>
              <button
                type="button"
                className="btn"
                onClick={() => setLeaveConfirmTarget(null)}
                style={{
                  flex: 1,
                  padding: '12px 18px',
                  borderRadius: 99,
                  background: '#f1f5f9',
                  color: 'var(--ink)',
                  fontWeight: 700,
                  fontSize: '0.9rem',
                  border: '1px solid rgba(15,23,42,0.1)',
                  cursor: 'pointer'
                }}
              >
                Stay on Checkout
              </button>
              <button
                type="button"
                className="btn"
                onClick={() => {
                  const target = leaveConfirmTarget;
                  isNavigatingRef.current = true;
                  setLeaveConfirmTarget(null);
                  if (target) {
                    window.onbeforeunload = null;
                    window.location.href = target;
                  }
                }}
                style={{
                  flex: 1,
                  padding: '12px 18px',
                  borderRadius: 99,
                  background: '#ef4444',
                  color: '#fff',
                  fontWeight: 700,
                  fontSize: '0.9rem',
                  border: 'none',
                  cursor: 'pointer',
                  boxShadow: '0 8px 20px -6px rgba(239, 68, 68, 0.4)'
                }}
              >
                Leave Page
              </button>
            </div>
          </div>
        </div>
      )}

    </>
  );
}
