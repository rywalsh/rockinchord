import React from 'react';
import logo from '../RockinChord Guitar Emblem.png';

export default function BrandLogo({ compact = false }) {
  return <span className={`brand-logo${compact ? ' brand-logo-compact' : ''}`}><img src={logo} alt="RockinChord.com" /></span>;
}
