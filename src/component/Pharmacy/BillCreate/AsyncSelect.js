import React, { useState } from 'react';
import AsyncCreatableSelect from 'react-select/async-creatable';
import './FloatingSelect.css';

const customStyles = {
  control: (base) => ({
    ...base,
    backgroundColor: 'white',
    border: 'none',
    boxShadow: 'none',
    borderRadius: '1px',
    padding: '6px 8px 6px',
    color: 'black',
  }),
  menu: (base) => ({
    ...base,
    zIndex: 9999,
    backgroundColor: 'white',
    color: 'black',
    borderRadius: '10px',
    marginTop: 4,
  }),
  option: (base, state) => ({
    ...base,
    backgroundColor: state.isFocused ? '#0d6efd' : 'transparent',
    color: state.isFocused ? 'white' : 'black',
    padding: 10,
  }),
  singleValue: (base) => ({
    ...base,
    color: 'black',
  }),
  input: (base) => ({
    ...base,
    color: 'black',
    fontWeight: 'bold',
  }),
  placeholder: (base) => ({
    ...base,
    color: 'black',
  }),
};

export default function FloatingSelect({
  label,
  value,
  onChange,
  placeholder,
  tabIndex,
  loadOptions,        // <-- NEW
  onCreateOption      // <-- Optional: if you want creatable
}) {
  const [isFocused, setIsFocused] = useState(false);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      setTimeout(() => {
        const allFocusable = Array.from(
          document.querySelectorAll(
            'input, select, textarea, button, [tabindex]:not([tabindex="-1"])'
          )
        ).filter((el) => !el.disabled && el.tabIndex >= 0);

        const currentIndex = allFocusable.findIndex((el) => el === document.activeElement);
        const next = allFocusable[currentIndex + 1];
        if (next) next.focus();
      }, 100);
    }

    // if (e.ctrlKey && e.key === 'c' && value) {
    //   const copyText = value.label || value.value;
    //   navigator.clipboard.writeText(copyText);
    //   console.log('Copied:', copyText);
      
    // }
      if (e.ctrlKey && e.key === 'c' && value) {
        const copyText = value.label || value.value;
        copyToClipboard(copyText);
      }
  };

    // Clipboard copy function
    const copyToClipboard = (text) => {
      if (navigator.clipboard && window.isSecureContext) {
        // Modern API (HTTPS / localhost)
        navigator.clipboard.writeText(text)
          .then(() => console.log('Copied:', text))
          .catch(() => fallbackCopy(text));
      } else {
        fallbackCopy(text); // fallback for HTTP
      }
    };

    // Fallback using textarea
    const fallbackCopy = (text) => {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';  // avoid scrolling
      textarea.style.top = '-9999px';
      document.body.appendChild(textarea);
      textarea.focus();
      textarea.select();
      try {
        document.execCommand('copy');
        console.log('Copied (fallback):', text);
      } catch (err) {
        console.error('Copy failed', err);
      }
      document.body.removeChild(textarea);
    };


  return (
    <div className="floating-select-wrapper">
      <div className={`floating-select-container ${value ? 'filled' : ''} ${isFocused ? 'focused' : ''}`}>
        <label className="floating-label">{label}</label>
        <AsyncCreatableSelect
          cacheOptions
          loadOptions={loadOptions}
          defaultOptions={false}
          value={value}
          onChange={onChange}
          onCreateOption={onCreateOption}
          onKeyDown={handleKeyDown}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          styles={customStyles}
          placeholder={placeholder}
          tabIndex={tabIndex}
          isSearchable
          menuPlacement="auto"
          menuPosition="absolute"
        />
      </div>
    </div>
  );
}
