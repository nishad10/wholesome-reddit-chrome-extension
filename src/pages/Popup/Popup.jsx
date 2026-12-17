import React, { useEffect, useState } from 'react';
import './Popup.css';
import {
  DEFAULT_SUBREDDITS,
  loadChecked,
  saveChecked,
  toggleChecked,
} from '../../lib/subreddits';

const Popup = () => {
  // null until the saved list has been read from chrome.storage.sync
  const [checked, setChecked] = useState(null);

  useEffect(() => {
    loadChecked().then(setChecked);
  }, []);

  const handleCheck = (event) => {
    const next = toggleChecked(
      checked,
      event.target.value,
      event.target.checked
    );
    setChecked(next);
    saveChecked(next);
  };

  return (
    <div className="App">
      <header className="App-header">
        <div className="title">Subreddits to use</div>
        {checked && (
          <div className="list-container">
            {DEFAULT_SUBREDDITS.map((item) => (
              <label key={item}>
                <input
                  value={item}
                  type="checkbox"
                  checked={checked.includes(item)}
                  onChange={handleCheck}
                />
                r/{item}
              </label>
            ))}
          </div>
        )}
        {checked && checked.length === 0 && (
          <div className="hint">Nothing ticked, so all of them are used.</div>
        )}
      </header>
    </div>
  );
};

export default Popup;
