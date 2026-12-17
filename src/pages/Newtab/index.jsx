import React from 'react';
import { createRoot } from 'react-dom/client';

import Newtab from './Newtab';
import './index.css';

createRoot(document.getElementById('app-container')).render(<Newtab />);
