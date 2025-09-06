import fetch from 'node-fetch';
import {sleep} from './sleep.js';
import {MAX_RETRIES,BACKOFF_FACTOR} from '../config/constants.js';

export async function fetchJsonWithRetry(url,options={},maxRetries=MAX_RETRIES){
    let attempt =0;
    let lastErr;
    while(attempt<maxRetries){
        try{
            const res = await fetch(url,options);
            if(!res.ok){
                lastErr = new Error(`Fetch failed with status: ${res.status}`);
                console.error(lastErr);
            }
            return await res.json();
        }catch(err){
            lastErr = err;
            attempt++;
            if(attempt>=maxRetries){
                break;
            }
            const delay = BASE_DELAY_MS * Math.pow(BACKOFF_FACTOR,attempt-1)+Math.floor(Math.random()*200);
            await sleep(delay);
        }
    }
    console.error(lastErr) || new Error('Fetch failed after retries');
}