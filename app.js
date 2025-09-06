import express from 'express';
import region from './routes/regionRoutes.js';

const app = express();

let requestCount = 0;
app.use((req,res,next)=>{
    requestCount++;
    next();
})

app.use(express.json());

app.use('/region-insights',region);

app.use('/health',(_req,res)=>{
    res.json({
        status:"ok",
        requestCount,
    });
})

export default app;