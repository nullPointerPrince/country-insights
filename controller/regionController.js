import {fetchRegionInsights} from '../service/regionService.js';

export async function getRegionInsights(req,res){
    const regionQuery = req.query.region;
    if(!regionQuery){
        return res.status(400).json({error:"Missing region query parameter"});
    }

    try{
        const response = await fetchRegionInsights(regionQuery);
        return res.json(response);
    }catch(err){
        console.error("error in getRegionInsights:",err);
        return res.status(502).json({error:"Failed to fetch region data after multiple attempts"});
    }
}