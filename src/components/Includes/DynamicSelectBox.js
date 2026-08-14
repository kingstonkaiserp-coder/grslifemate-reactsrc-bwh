import React, { useState, useEffect, useMemo, useRef, useImperativeHandle, forwardRef } from 'react';
import { Search, ChevronDown, X } from 'lucide-react';

const PaginatedDropdown = forwardRef(({
  placeholder = 'Select',
  value = null,
  onChange = () => { },
  onSearch = () => { },
  ItemList = [],
  onKeyDown = () => { },
  nextRef = null,
  SelectIsOpen = true
}, ref) => {

  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const jumpSize = 10;

  const dropdownRef = useRef(null);
  const searchRef = useRef(null);
  const itemsListRef = useRef(null);

  useImperativeHandle(ref, () => ({
    focus: () => { setIsOpen(true); setTimeout(() => searchRef.current?.focus(), 0); },
    blur: () => searchRef.current?.blur(),
    open: () => setIsOpen(true),
    close: () => setIsOpen(false),
    // handleKeyDownInternal: (e) => handleKeyDownInternal(e)
  }));

  // Filter items safely based on your AntD structure {Value, Label}
  const filteredItems = useMemo(() => {
    const list = ItemList || [];
    return list.filter(item => {
      const val = String(item?.Label ?? '');
      const desc = String(item?.Value ?? '');
      return val.toLowerCase().includes(searchTerm.toLowerCase()) ||
        desc.toLowerCase().includes(searchTerm.toLowerCase());
    });
  }, [ItemList, searchTerm]);

  useEffect(() => {
    setHighlightedIndex(0)
  }, [searchTerm]);

  useEffect(() => {
    if (SelectIsOpen === false) {
      setIsOpen(false)
    }
  }, [SelectIsOpen]);

  useEffect(() => {
    if (isOpen && searchRef.current) searchRef.current.focus();
  }, [isOpen]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false); // close dropdown
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    } else {
      document.removeEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  // const scrollToHighlighted = () => {
  //   if (itemsListRef.current && highlightedIndex >= 0) {
  //     const highlightedElement = itemsListRef.current.children[highlightedIndex];
  //     if (highlightedElement) highlightedElement.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  //   }
  // };

  const scrollToHighlighted = () => {
    if (itemsListRef.current && highlightedIndex >= 0) {
      const itemHeight = itemsListRef.current.children[0]?.offsetHeight ?? 0;
      itemsListRef.current.scrollTop = highlightedIndex * itemHeight;
    }
  };


  useEffect(() => { if (isOpen) setTimeout(scrollToHighlighted, 0); }, [highlightedIndex, isOpen]);

  const handleItemClick = (item) => {
    onChange(item?.Value ?? item);
    setIsOpen(false);
    setSearchTerm('');
    setHighlightedIndex(0);
    // Focus next input if nextRef exists
    if (nextRef?.current) {
      nextRef.current.focus();
    }
  };

  const handleSearchChange = (e) => {
    const val = e.target.value;
    setSearchTerm(val);
    onSearch(val);
  };

  const handleKeyDownInternal = (e) => {
    if (!isOpen) return;
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        if (highlightedIndex < filteredItems.length - 1) setHighlightedIndex(prev => prev + 1);
        break;
      case 'ArrowUp':
        e.preventDefault();
        if (highlightedIndex > 0) setHighlightedIndex(prev => prev - 1);
        break;
      case 'Enter':
        e.preventDefault();
        if (filteredItems[highlightedIndex]) handleItemClick(filteredItems[highlightedIndex]);
        break;
      case 'Escape':
        setIsOpen(false);
        break;
      case 'PageDown':
        e.preventDefault();
        setHighlightedIndex(prev => Math.min(filteredItems.length - 1, prev + jumpSize));
        break;
      case 'PageUp':
        e.preventDefault();
        setHighlightedIndex(prev => Math.max(0, prev - jumpSize));
        break;
      case 'Home':
        e.preventDefault();
        setHighlightedIndex(0);
        break;
      case 'End':
        e.preventDefault();
        setHighlightedIndex(filteredItems.length - 1);
        break;
      default:
        break;
    }
  };

  const clearSelection = (e) => {
    e.stopPropagation();
    onChange(null);
  };

  const css = `
    .clear-icon {
      position: absolute;
      right: 1.5rem; /* leave room for chevron */
      cursor: pointer;
      color: #9ca3af;
      width: 0.75rem;
      height: 0.75rem;
    }

    .dropdown-wrapper {
      position: relative;
      width: 100%; 
      font-size: 0.75rem;
    }

    .dropdown-button {
      width: 100%;
      padding: 0.375rem 0.5rem;
      background-color: #fff;
      border: 1px solid #d1d5db;
      border-radius: 0.25rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
      cursor: pointer;
      transition: all 0.15s;
      text-align: left;
    }

    .dropdown-button:hover {
      border-color: #9ca3af; 
    }

    .dropdown-button:focus { 
      outline: none;
      ring: 2px solid #3b82f6;
      border-color: #3b82f6;
    }

    .dropdown-button-text { 
      color: #374151;
    }

    .dropdown-chevron { 
      transition: transform 0.15s;
      color: #9ca3af;
      width: 0.75rem;
      height: 0.75rem;
    }

    .dropdown-chevron.open { 
      transform: rotate(180deg);
    }

    .dropdown-content {
      position: absolute;
      width: 100%;
      max-height: 25rem;
      background-color: #fff;
      border: 1px solid #d1d5db;
      border-radius: 0.25rem;
      box-shadow: 0 8px 10px -3px rgba(0,0,0,0.1);
      z-index: 50;
    }

    .search-section { 
      padding: 0.25rem; 
      border-bottom: 1px solid #e5e7eb;
    }

    .search-wrapper { 
      position: relative;
    }

    .search-icon { 
      position: absolute;
      left: 0.25rem;
      top: 50%;
      transform: translateY(-50%);
      width: 0.75rem;
      height: 0.75rem;
      color: #9ca3af;
    }

    .search-input {
      width: 100%;
      padding: 0.2rem 0.25rem 0.2rem 1.5rem;
      border: 1px solid #e5e7eb;
      border-radius: 0.25rem;
      font-size: 0.75rem;
    }

    .search-input:focus { 
      outline: none;
      ring: 2px solid #3b82f6;
      border-color: #3b82f6;
    }

    .items-list { 
      max-height: 20rem;
      overflow-y: auto; 
      scroll-behavior: smooth;
    }

    .item {
      padding: 0.25rem 0.5rem;
      cursor: pointer;
      border-bottom: 1px solid #f3f4f6;
      transition: background-color 0.15s; 
      font-size: 0.75rem; 
    }

    .item:last-child { 
      border-bottom: none;
    }

    .item:hover { 
      background-color: #f9fafb;
    }
    .item.highlighted { 
      background-color: #147ffa;
      color:white 
    }

    .item.selected { 
      background-color: #dbeafe;
      color: #1e40af;
    }

    .item-title { 
      font-weight: 500;
    }

    .no-items { 
      padding: 0.25rem;
      text-align: center;
      color: #ef4444;
      font-size: 0.75rem;
    }
  `;

  return (
    <>
      <div className="dropdown-wrapper" ref={dropdownRef}>
        <button
          onClick={() => setIsOpen(!isOpen)}
          onKeyDown={(e) => { handleKeyDownInternal(e); onKeyDown(e); }}
          className="dropdown-button"
        >
          <span className="dropdown-button-text">
            {ItemList.find(item => item?.Value === value)?.Label ?? <span style={{ color: '#b7b7b7ff' }}>{placeholder}</span>}
          </span>

          {value && <X className="clear-icon" onClick={clearSelection} />}

          <ChevronDown className={`dropdown-chevron ${isOpen ? 'open' : ''}`} />
        </button>
        {isOpen && (
          <div className="dropdown-content">
            <div className="search-section">
              <div className="search-wrapper">
                <Search className="search-icon" />
                <input
                  ref={searchRef}
                  type="text"
                  value={searchTerm}
                  onChange={handleSearchChange}
                  onKeyDown={(e) => { handleKeyDownInternal(e); onKeyDown(e); }}
                  placeholder={`Search ${placeholder.toLowerCase()}...`}
                  className="search-input"
                />
              </div>
            </div>
            <div className="items-list" ref={itemsListRef}>
              {filteredItems.length > 0 ? (
                filteredItems.sort((a, b) => a.Label.localeCompare(b.Label)).map((item, index) => (
                  <div
                    key={item?.Value ?? index}
                    onClick={() => handleItemClick(item)}
                    className={`item ${index === highlightedIndex ? 'highlighted' : ''} ${value === item?.Value ? 'selected' : ''}`}
                  >
                    <div className="item-title">{item?.Label}</div>
                  </div>
                ))
              ) : (
                <div className="no-items">No {placeholder.toLowerCase()} found matching "{searchTerm}"</div>
              )}
            </div>
          </div>
        )}
      </div>
      <style>{css}</style>
    </>
  );
});


export default PaginatedDropdown;
