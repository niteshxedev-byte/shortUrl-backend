import { createClient } from "redis";


const redisClient = createClient({
    url:process.env.REDIS_URL
})


redisClient.on("error",(error)=>{
    console.error("Redis error: ", error.message);
})


export const connectRedis = async ()=>{

    if(!process.env.REDIS_URL){
        console.warn("redis url is not set:=> skipping redisConnection")
        return;
    }
    if(!redisClient.isOpen){
        await redisClient.connect();
        console.log("Connected to redis")
    }
}

export const safeRedisGet = async (key)=>{
    if(!redisClient.isOpen) return null;
    try{
        return await redisClient.get(key);

    }catch{
return null
    }
};



export const safeRedisSet =  async (key, value,ttlseconds)=>{
        if(!redisClient.isOpen || ttlseconds <=0) return;
        try{
                await redisClient.set(key,value,{EX:ttlseconds})
        }catch(error){
console.error("Redis set error:", error.message);
        }
}



export const safeRedisDel = async (...key)=>{
    const vaidKeys = key.filter(Boolean);
    if(!redisClient.isOpen || vaidKeys.length ===0) return;

    try{
        await redisClient.del(vaidKeys);
    }
    catch(error){
        console.error("redis del error : ",error);
    }
}


export default redisClient;
