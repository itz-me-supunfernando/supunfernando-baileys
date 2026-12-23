/* supunfernando-vip-baileys — Maintained by Mr. Supun Fernando (https://supunofc.site). */
import { proto } from '../../WAProto/index.js';
import { initAuthCreds } from '../Utils/auth-utils.js';
import { BufferJSON } from '../Utils/generics.js';
import logger from '../Utils/logger.js';

export async function makeCacheManagerAuthState(store, sessionKey) {
    let cacheManager;
    try {
        const mod = await import('cache-manager');
        cacheManager = mod.default ?? mod;
    }
    catch (err) {
        const helpful = new Error("`cache-manager` is required for `makeCacheManagerAuthState`. Install it first (`pnpm add cache-manager`).");
        helpful.cause = err;
        throw helpful;
    }
    const defaultKey = (file) => `${sessionKey}:${file}`;
    const databaseConn = await cacheManager.caching(store);
    const writeData = async (file, data) => {
        let ttl = undefined;
        if (file === 'creds') {
            ttl = 63115200;
        }
        await databaseConn.set(defaultKey(file), JSON.stringify(data, BufferJSON.replacer), ttl);
    };
    const readData = async (file) => {
        try {
            const data = await databaseConn.get(defaultKey(file));
            if (data) {
                return JSON.parse(data, BufferJSON.reviver);
            }
            return null;
        }
        catch (error) {
            logger.error(error);
            return null;
        }
    };
    const removeData = async (file) => {
        try {
            return await databaseConn.del(defaultKey(file));
        }
        catch {
            logger.error(`Error removing ${file} from session ${sessionKey}`);
        }
    };
    const clearState = async () => {
        try {
            const result = await databaseConn.store.keys(`${sessionKey}*`);
            await Promise.all(result.map(async (key) => databaseConn.del(key)));
        }
        catch { }
    };
    const creds = (await readData('creds')) || initAuthCreds();
    return {
        clearState,
        saveCreds: () => writeData('creds', creds),
        state: {
            creds,
            keys: {
                get: async (type, ids) => {
                    const data = {};
                    await Promise.all(ids.map(async (id) => {
                        let value = await readData(`${type}-${id}`);
                        if (type === 'app-state-sync-key' && value) {
                            value = proto.Message.AppStateSyncKeyData.fromObject(value);
                        }
                        data[id] = value;
                    }));
                    return data;
                },
                set: async (data) => {
                    const tasks = [];
                    for (const category in data) {
                        for (const id in data[category]) {
                            const value = data[category][id];
                            const key = `${category}-${id}`;
                            tasks.push(value ? writeData(key, value) : removeData(key));
                        }
                    }
                    await Promise.all(tasks);
                }
            }
        }
    };
}
export default makeCacheManagerAuthState;
