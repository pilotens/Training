import { render } from 'preact';
import { App } from './app';
import { db } from './db/db';
import './styles.css';

// Öppnar databasen (och fyller i övningslistan första gången).
void db();

// Be iOS att inte rensa appens lagring.
if (navigator.storage?.persist) void navigator.storage.persist();

render(<App />, document.getElementById('app')!);
