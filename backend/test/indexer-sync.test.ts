import { expect, test, vi } from 'vitest';
import type { PublicClient } from 'viem';
import { Indexer } from '../src/chain/indexer.js';
import { openDatabase } from '../src/db/client.js';
import { getRoundById, upsertRound } from '../src/db/rounds.js';
import { silentLogger } from '../src/runtime.js';
import { refreshRoundFromChain } from '../src/services/rounds.js';
import { ROUND_ADDRESS } from './fixtures.js';

vi.mock('../src/services/rounds.js', () => ({ refreshRoundFromChain: vi.fn() }));

test('backfill reads historical logs but checks state only at the confirmed target', async () => {
  const db = openDatabase(':memory:');
  try {
    const round = upsertRound(db, { address: ROUND_ADDRESS, chainId: 11155111, startBlock: 100, name: 'Demo' });
    const getLogs = vi.fn().mockResolvedValue([]);
    const client = { getBlockNumber: async () => 306n, getLogs } as unknown as PublicClient;
    const indexer = new Indexer(db, client, silentLogger, { confirmations: 1, batchBlocks: 100, pollMs: 4000 });
    const refresh = vi.mocked(refreshRoundFromChain);
    refresh.mockRejectedValueOnce(new Error('state unavailable')).mockResolvedValue(round);
    await expect(indexer.syncRound(round)).rejects.toThrow('state unavailable');
    expect(getLogs.mock.calls.map(([q]) => q.toBlock)).toEqual([199n, 299n, 305n]);
    expect(refresh).toHaveBeenCalledTimes(1);
    expect(refresh).toHaveBeenCalledWith(db, client, round, 305n);
    const retry = getRoundById(db, round.id)!;
    expect(retry.last_indexed_block).toBe(299);
    await indexer.syncRound(retry);
    expect(getRoundById(db, round.id)?.last_indexed_block).toBe(305);
  } finally {
    db.close();
  }
});
