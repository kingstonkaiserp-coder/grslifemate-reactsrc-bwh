import React, { useState, useRef, useEffect, forwardRef } from 'react';
import CreatableSelect from 'react-select/creatable';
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
    FontWeight: '800'
  }),
  menu: (base) => ({
    ...base,
    zIndex: 9999,
    backgroundColor: 'white',
    color: 'black',
    borderRadius: '10px',
    marginTop: 4,
    FontWeight: '800',
  }),
  option: (base, state) => ({
    ...base,
    backgroundColor: state.isFocused ? '#0d6efd' : 'transparent',
    color: state.isFocused ? 'white' : 'black',
    FontWeight: '800',
    padding: 10,
  }),
  singleValue: (base) => ({
    ...base,
    color: 'black',
    whiteSpace: 'normal',      // ✅ allow multi-line
    wordBreak: 'break-word',
    overflow: 'visible',
    maxWidth: '100%',
  }),
  input: (base) => ({
    ...base,
    color: 'black',
    FontWeight: 'bold',
    FontWeight: '800',
  }),
  placeholder: (base) => ({
    ...base,
    color: 'black',
    FontWeight: '800',
  }),
};

const FloatingSelect = forwardRef(function FloatingSelect({
  label,
  options = [],
  value,
  onChange,
  placeholder,
  tabIndex,
  onInputChange,
  loadOptions =[],
  props = {},
}, ref) {
  const [isFocused, setIsFocused] = useState(false);
  const [internalOptions, setInternalOptions] = useState(options);
  const [inputValue, setInputValue] = useState('');

  // useEffect(() => {
  //   setInternalOptions(options);
  // }, [options]);

  useEffect(() => {
    const sorted = [...options].sort((a, b) => {
      const labelA = a.label.toLowerCase();
      const labelB = b.label.toLowerCase();
      return labelA.localeCompare(labelB); // Ascending
    });
    setInternalOptions(sorted);
  }, [options]);

  const handleCreate = (inputValue) => {
    const newOption = { label: inputValue, value: inputValue };
    const updatedOptions = [...internalOptions, newOption];
    setInternalOptions(updatedOptions);
    onChange(newOption); // auto-select newly created option
  };

  const handleKeyDown = (e) => {
  if (e.key === 'Enter') {
    // Let react-select handle it first
    setTimeout(() => {
      const allFocusable = Array.from(
        document.querySelectorAll(
          'input, select, textarea, button, [tabindex]:not([tabindex="-1"])'
        )
      ).filter((el) => !el.disabled && el.tabIndex >= 0);

      const currentIndex = allFocusable.findIndex((el) => el === document.activeElement);
      const next = allFocusable[currentIndex + 1];
      if (next) next.focus();
    }, 100); // Small delay to allow selection to happen
  }
};


  return (
   <div className="floating-select-wrapper">
  <div className={`floating-select-container ${value ? 'filled' : ''} ${isFocused ? 'focused' : ''}`}>
    <label className="floating-label">{label}</label>
    <CreatableSelect
      //options={internalOptions}
      value={value}
      onChange={onChange}
      onCreateOption={handleCreate}
      onKeyDown={handleKeyDown}
      onFocus={() => setIsFocused(true)}
      onBlur={() => setIsFocused(false)}
      styles={customStyles}
      placeholder={placeholder}
      tabIndex={tabIndex}
      isSearchable
      menuPlacement="auto"
      // menuPosition="absolute"
      menuPortalTarget={document.body}
      menuPosition="fixed"
      size="small"
      ref={ref}
      inputValue={inputValue}
      onInputChange={(val) => setInputValue(val)} // capture typed text
      filterOption={(option) => {
        // Basic filter - only show items that match the input
        return option.label.toLowerCase().includes(inputValue.toLowerCase());
      }}
      options={
        [...internalOptions].sort((a, b) => {
          const input = inputValue.toLowerCase();
          const aLabel = a.label.toLowerCase();
          const bLabel = b.label.toLowerCase();

          const aScore = aLabel === input ? 0 : aLabel.startsWith(input) ? 1 : 2;
          const bScore = bLabel === input ? 0 : bLabel.startsWith(input) ? 1 : 2;

          if (aScore !== bScore) return aScore - bScore;
          return aLabel.localeCompare(bLabel);
        })
      }
    />
  </div>
</div>

  );
});

export default FloatingSelect;
