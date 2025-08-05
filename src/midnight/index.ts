import { createInterface } from 'node:readline/promises';
import { StandaloneConfig } from './config.js';
import * as api from './api.js';
import { BabyHealth } from '@midnight-ntwrk/baby-contract';

let logger: any;

/**
 * This seed gives access to tokens minted in the genesis block of a local development node - only
 * used in standalone networks to build a wallet with initial funds.
 */
const GENESIS_MINT_WALLET_SEED =
  '0000000000000000000000000000000000000000000000000000000000000001';

// Types
interface Config {
  indexer: string;
  indexerWS: string;
  node: string;
  proofServer: string;
}

interface WalletResult {
  wallet: any;
  publickey: string;
}

// String to bytes32 conversion
const stringToBytes32 = (str: string): Uint8Array => {
  const byteLength = 32;
  const bytes = new Uint8Array(byteLength);
  for (let i = 0; i < str.length && i < byteLength; i++) {
    bytes[i] = str.charCodeAt(i);
  }
  return bytes;
};

// Seed to bytes32 conversion
const seedToBytes32 = (hexString: string): Uint8Array => {
  if (hexString.length !== 64) {
    throw new Error(
      'Invalid private key, hexadecimal string must have exactly 64 characters.',
    );
  }

  const bytes = new Uint8Array(32);
  for (let i = 0; i < 32; i++) {
    const byteValue = parseInt(hexString.substr(i * 2, 2), 16);
    if (isNaN(byteValue)) {
      throw new Error('Invalid character found in the private key.');
    }
    bytes[i] = byteValue;
  }
  return bytes;
};

// Get baby health ledger state
export const getBabyHealthLedgerState = (
  providers: any,
  contractAddress: string,
) =>
  providers.publicDataProvider
    .queryContractState(contractAddress)
    .then((contractState: any) =>
      contractState != null ? BabyHealth.ledger(contractState.data) : null,
    );

// Join contract helper
const join = async (
  providers: any,
  contractAddress: string,
  privateState: any,
): Promise<any> => {
  return await api.joinContract(providers, contractAddress, privateState);
};

// Deploy or join helper
const deployOrJoin = async (
  providers: any,
  contractAddress: string,
  seed: string,
): Promise<any> => {
  return await join(providers, contractAddress, {
    secretKey: stringToBytes32(seed),
  });
};

// Get public key
export const getPublicKey = async (
  config: Config,
  _logger: any,
  privatekey: string,
): Promise<string | null> => {
  const wallet = await api.buildWalletAndNoWaitForFunds(
    config,
    privatekey,
    _logger,
  );
  return wallet.publickey;
};

// Build wallet from seed
const buildWalletFromSeed = async (
  config: Config,
  seed: string,
): Promise<WalletResult> => {
  return await api.buildWalletAndWaitForFunds(config, seed, '');
};

// Build wallet
const buildWallet = async (
  config: Config,
  seed: string,
): Promise<{ wallet: Promise<WalletResult>; seed: string }> => {
  return {
    wallet: buildWalletFromSeed(config, seed),
    seed: seed,
  };
};

// Create child ID
export const createChildId = async (
  config: Config,
  _logger: any,
  contractAddress: string,
  privatekey: string,
  name: string,
  birthDate: string,
  gender: string,
): Promise<any> => {
  logger = _logger;
  api.setLogger(_logger);

  let env: any;
  const wallet1 = await buildWallet(config, privatekey);
  const wallet = await wallet1.wallet;
  let resolvedWallet: any = null;

  try {
    if (wallet !== null) {
      resolvedWallet = wallet.wallet;
      const providers = await api.configureProviders(resolvedWallet, config);
      const result = await internalCreateChildId(
        providers,
        contractAddress,
        privatekey,
        name,
        birthDate,
        gender,
      );
      return result;
    }
    return null;
  } catch (e) {
    if (e instanceof Error) {
      logger.error(`Found error '${e.message}'`);
      logger.info('Exiting...');
      logger.debug(`${e.stack}`);
    } else {
      throw e;
    }
  } finally {
    try {
      if (resolvedWallet !== null) {
        await resolvedWallet.close();
      }
    } catch (e) {
      // Silent error handling
    } finally {
      try {
        if (env !== undefined) {
          await env.down();
          logger.info('Goodbye');
          process.exit(0);
        }
      } catch (e) {
        // Silent error handling
      }
    }
  }
};

// Internal create child ID
const internalCreateChildId = async (
  providers: any,
  contractAddress: string,
  privatekey: string,
  name: string,
  birthDate: string,
  gender: string,
): Promise<any> => {
  const babyHealthApi = await deployOrJoin(
    providers,
    contractAddress,
    privatekey,
  );
  if (babyHealthApi === null) {
    return null;
  }

  try {
    const result = await api.createChildId(
      babyHealthApi,
      stringToBytes32(name),
      stringToBytes32(birthDate),
      stringToBytes32(gender),
    );
    console.log(result);
    return result;
  } finally {
    // Clean up if needed
  }
};

// Generate NFT ID
export const generateNFTId = async (
  config: Config,
  _logger: any,
  contractAddress: string,
  privatekey: string,
  firstname: string,
  lastname: string,
  email: string,
): Promise<any> => {
  logger = _logger;
  api.setLogger(_logger);

  let env: any;
  const wallet1 = await buildWallet(config, privatekey);
  const wallet = await wallet1.wallet;
  let resolvedWallet: any = null;

  try {
    if (wallet !== null) {
      resolvedWallet = wallet.wallet;
      const providers = await api.configureProviders(resolvedWallet, config);
      const result = await internalGenerateNFTId(
        providers,
        contractAddress,
        privatekey,
        firstname,
        lastname,
        email,
      );
      return result;
    }
    return null;
  } catch (e) {
    if (e instanceof Error) {
      logger.error(`Found error '${e.message}'`);
      logger.info('Exiting...');
      logger.debug(`${e.stack}`);
    } else {
      throw e;
    }
  } finally {
    try {
      if (resolvedWallet !== null) {
        await resolvedWallet.close();
      }
    } catch (e) {
      // Silent error handling
    } finally {
      try {
        if (env !== undefined) {
          await env.down();
          logger.info('Goodbye');
          process.exit(0);
        }
      } catch (e) {
        // Silent error handling
      }
    }
  }
};

// Internal generate NFT ID
const internalGenerateNFTId = async (
  providers: any,
  contractAddress: string,
  privatekey: string,
  firstname: string,
  lastname: string,
  email: string,
): Promise<any> => {
  const babyHealthApi = await deployOrJoin(
    providers,
    contractAddress,
    privatekey,
  );
  if (babyHealthApi === null) {
    return null;
  }

  try {
    const result = await api.generateNFTId(
      babyHealthApi,
      stringToBytes32(firstname),
      stringToBytes32(lastname),
      stringToBytes32(email),
    );
    console.log(result);
    return result;
  } finally {
    // Clean up if needed
  }
};

// Generate role-based NFT
export const generateRoleBasedNFT = async (
  config: Config,
  _logger: any,
  contractAddress: string,
  privatekey: string,
  nftId: string,
  childId: string,
  recipient: string,
  role: string,
  validUntil: string,
): Promise<any> => {
  logger = _logger;
  api.setLogger(_logger);

  let env: any;
  const wallet1 = await buildWallet(config, privatekey);
  const wallet = await wallet1.wallet;
  let resolvedWallet: any = null;

  try {
    if (wallet !== null) {
      resolvedWallet = wallet.wallet;
      const providers = await api.configureProviders(resolvedWallet, config);
      const result = await internalGenerateRoleBasedNFT(
        providers,
        contractAddress,
        privatekey,
        nftId,
        childId,
        recipient,
        role,
        validUntil,
      );
      return result;
    }
    return null;
  } catch (e) {
    if (e instanceof Error) {
      logger.error(`Found error '${e.message}'`);
      logger.info('Exiting...');
      logger.debug(`${e.stack}`);
    } else {
      throw e;
    }
  } finally {
    try {
      if (resolvedWallet !== null) {
        await resolvedWallet.close();
      }
    } catch (e) {
      // Silent error handling
    } finally {
      try {
        if (env !== undefined) {
          await env.down();
          logger.info('Goodbye');
          process.exit(0);
        }
      } catch (e) {
        // Silent error handling
      }
    }
  }
};

// Internal generate role-based NFT
const internalGenerateRoleBasedNFT = async (
  providers: any,
  contractAddress: string,
  privatekey: string,
  nftId: string,
  childId: string,
  recipient: string,
  role: string,
  validUntil: string,
): Promise<any> => {
  const babyHealthApi = await deployOrJoin(
    providers,
    contractAddress,
    privatekey,
  );
  if (babyHealthApi === null) {
    return null;
  }

  try {
    const result = await api.generateRoleBasedNFT(
      babyHealthApi,
      stringToBytes32(nftId),
      stringToBytes32(childId),
      stringToBytes32(recipient),
      stringToBytes32(role),
      stringToBytes32(validUntil),
    );
    console.log(result);
    return result;
  } finally {
    // Clean up if needed
  }
};

// Get role from NFT
export const getRoleFromNFT = async (
  config: Config,
  _logger: any,
  contractAddress: string,
  privatekey: string,
  nftId: string,
): Promise<any> => {
  logger = _logger;
  api.setLogger(_logger);

  let env: any;
  const wallet1 = await buildWallet(config, privatekey);
  const wallet = await wallet1.wallet;
  let resolvedWallet: any = null;

  try {
    if (wallet !== null) {
      resolvedWallet = wallet.wallet;
      const providers = await api.configureProviders(resolvedWallet, config);
      const result = await internalGetRoleFromNFT(
        providers,
        contractAddress,
        privatekey,
        nftId,
      );
      return result;
    }
    return null;
  } catch (e) {
    if (e instanceof Error) {
      logger.error(`Found error '${e.message}'`);
      logger.info('Exiting...');
      logger.debug(`${e.stack}`);
    } else {
      throw e;
    }
  } finally {
    try {
      if (resolvedWallet !== null) {
        await resolvedWallet.close();
      }
    } catch (e) {
      // Silent error handling
    } finally {
      try {
        if (env !== undefined) {
          await env.down();
          logger.info('Goodbye');
          process.exit(0);
        }
      } catch (e) {
        // Silent error handling
      }
    }
  }
};

// Internal get role from NFT
const internalGetRoleFromNFT = async (
  providers: any,
  contractAddress: string,
  privatekey: string,
  nftId: string,
): Promise<any> => {
  const babyHealthApi = await deployOrJoin(
    providers,
    contractAddress,
    privatekey,
  );
  if (babyHealthApi === null) {
    return null;
  }

  try {
    const result = await api.getRoleFromNFT(
      babyHealthApi,
      stringToBytes32(nftId),
    );
    return result;
  } finally {
    // Clean up if needed
  }
};

// Generate CSet
export const generateCSet = async (
  config: Config,
  _logger: any,
  contractAddress: string,
  privatekey: string,
  nftId: string,
  aesKey: string,
): Promise<any> => {
  logger = _logger;
  api.setLogger(_logger);

  let env: any;
  const wallet1 = await buildWallet(config, privatekey);
  const wallet = await wallet1.wallet;
  let resolvedWallet: any = null;

  try {
    if (wallet !== null) {
      resolvedWallet = wallet.wallet;
      const providers = await api.configureProviders(resolvedWallet, config);
      const result = await internalGenerateCSet(
        providers,
        contractAddress,
        privatekey,
        nftId,
        aesKey,
      );
      return result;
    }
    return null;
  } catch (e) {
    if (e instanceof Error) {
      logger.error(`Found error '${e.message}'`);
      logger.info('Exiting...');
      logger.debug(`${e.stack}`);
    } else {
      throw e;
    }
  } finally {
    try {
      if (resolvedWallet !== null) {
        await resolvedWallet.close();
      }
    } catch (e) {
      // Silent error handling
    } finally {
      try {
        if (env !== undefined) {
          await env.down();
          logger.info('Goodbye');
          process.exit(0);
        }
      } catch (e) {
        // Silent error handling
      }
    }
  }
};

// Internal generate CSet
const internalGenerateCSet = async (
  providers: any,
  contractAddress: string,
  privatekey: string,
  nftId: string,
  aesKey: string,
): Promise<any> => {
  const babyHealthApi = await deployOrJoin(
    providers,
    contractAddress,
    privatekey,
  );
  if (babyHealthApi === null) {
    return null;
  }

  try {
    const result = await api.generateCSet(
      babyHealthApi,
      stringToBytes32(nftId),
      stringToBytes32(aesKey),
    );
    console.log(result);
    return result;
  } finally {
    // Clean up if needed
  }
};

// Get AES key from CSet
export const getAESKeyFromCSet = async (
  config: Config,
  _logger: any,
  contractAddress: string,
  privatekey: string,
  nftId: string,
): Promise<any> => {
  logger = _logger;
  api.setLogger(_logger);

  let env: any;
  const wallet1 = await buildWallet(config, privatekey);
  const wallet = await wallet1.wallet;
  let resolvedWallet: any = null;

  try {
    if (wallet !== null) {
      resolvedWallet = wallet.wallet;
      const providers = await api.configureProviders(resolvedWallet, config);
      const result = await internalGetAESKeyFromCSet(
        providers,
        contractAddress,
        privatekey,
        nftId,
      );
      return result;
    }
    return null;
  } catch (e) {
    if (e instanceof Error) {
      logger.error(`Found error '${e.message}'`);
      logger.info('Exiting...');
      logger.debug(`${e.stack}`);
    } else {
      throw e;
    }
  } finally {
    try {
      if (resolvedWallet !== null) {
        await resolvedWallet.close();
      }
    } catch (e) {
      // Silent error handling
    } finally {
      try {
        if (env !== undefined) {
          await env.down();
          logger.info('Goodbye');
          process.exit(0);
        }
      } catch (e) {
        // Silent error handling
      }
    }
  }
};

// Internal get AES key from CSet
const internalGetAESKeyFromCSet = async (
  providers: any,
  contractAddress: string,
  privatekey: string,
  nftId: string,
): Promise<any> => {
  const babyHealthApi = await deployOrJoin(
    providers,
    contractAddress,
    privatekey,
  );
  if (babyHealthApi === null) {
    return null;
  }

  try {
    const result = await api.getAESKeyFromCSet(
      babyHealthApi,
      stringToBytes32(nftId),
    );
    return result;
  } finally {
    // Clean up if needed
  }
};

// Generate access policy
export const generateAccessPolicy = async (
  config: Config,
  _logger: any,
  contractAddress: string,
  privatekey: string,
  nftId: string,
  rights: string,
  expiry: string,
): Promise<any> => {
  logger = _logger;
  api.setLogger(_logger);

  let env: any;
  const wallet1 = await buildWallet(config, privatekey);
  const wallet = await wallet1.wallet;
  let resolvedWallet: any = null;

  try {
    if (wallet !== null) {
      resolvedWallet = wallet.wallet;
      const providers = await api.configureProviders(resolvedWallet, config);
      const result = await internalGenerateAccessPolicy(
        providers,
        contractAddress,
        privatekey,
        nftId,
        rights,
        expiry,
      );
      return result;
    }
    return null;
  } catch (e) {
    if (e instanceof Error) {
      logger.error(`Found error '${e.message}'`);
      logger.info('Exiting...');
      logger.debug(`${e.stack}`);
    } else {
      throw e;
    }
  } finally {
    try {
      if (resolvedWallet !== null) {
        await resolvedWallet.close();
      }
    } catch (e) {
      // Silent error handling
    } finally {
      try {
        if (env !== undefined) {
          await env.down();
          logger.info('Goodbye');
          process.exit(0);
        }
      } catch (e) {
        // Silent error handling
      }
    }
  }
};

// Internal generate access policy
const internalGenerateAccessPolicy = async (
  providers: any,
  contractAddress: string,
  privatekey: string,
  nftId: string,
  rights: string,
  expiry: string,
): Promise<any> => {
  const babyHealthApi = await deployOrJoin(
    providers,
    contractAddress,
    privatekey,
  );
  if (babyHealthApi === null) {
    return null;
  }

  try {
    const result = await api.generateAccessPolicy(
      babyHealthApi,
      stringToBytes32(nftId),
      stringToBytes32(rights),
      stringToBytes32(expiry),
    );
    console.log(result);
    return result;
  } finally {
    // Clean up if needed
  }
};

// Get range from access policy
export const getRangeFromAccessPolicy = async (
  config: Config,
  _logger: any,
  contractAddress: string,
  privatekey: string,
  nftId: string,
): Promise<any> => {
  logger = _logger;
  api.setLogger(_logger);

  let env: any;
  const wallet1 = await buildWallet(config, privatekey);
  const wallet = await wallet1.wallet;
  let resolvedWallet: any = null;

  try {
    if (wallet !== null) {
      resolvedWallet = wallet.wallet;
      const providers = await api.configureProviders(resolvedWallet, config);
      const result = await internalGetRangeFromAccessPolicy(
        providers,
        contractAddress,
        privatekey,
        nftId,
      );
      return result;
    }
    return null;
  } catch (e) {
    if (e instanceof Error) {
      logger.error(`Found error '${e.message}'`);
      logger.info('Exiting...');
      logger.debug(`${e.stack}`);
    } else {
      throw e;
    }
  } finally {
    try {
      if (resolvedWallet !== null) {
        await resolvedWallet.close();
      }
    } catch (e) {
      // Silent error handling
    } finally {
      try {
        if (env !== undefined) {
          await env.down();
          logger.info('Goodbye');
          process.exit(0);
        }
      } catch (e) {
        // Silent error handling
      }
    }
  }
};

// Internal get range from access policy
const internalGetRangeFromAccessPolicy = async (
  providers: any,
  contractAddress: string,
  privatekey: string,
  nftId: string,
): Promise<any> => {
  const babyHealthApi = await deployOrJoin(
    providers,
    contractAddress,
    privatekey,
  );
  if (babyHealthApi === null) {
    return null;
  }

  try {
    const result = await api.getRangeFromAccessPolicy(
      babyHealthApi,
      stringToBytes32(nftId),
    );
    return result;
  } finally {
    // Clean up if needed
  }
};

// Generate datum
export const generateDatum = async (
  config: Config,
  _logger: any,
  contractAddress: string,
  privatekey: string,
  nftId: string,
  cid: string,
): Promise<any> => {
  logger = _logger;
  api.setLogger(_logger);

  let env: any;
  const wallet1 = await buildWallet(config, privatekey);
  const wallet = await wallet1.wallet;
  let resolvedWallet: any = null;

  try {
    if (wallet !== null) {
      resolvedWallet = wallet.wallet;
      const providers = await api.configureProviders(resolvedWallet, config);
      const result = await internalGenerateDatum(
        providers,
        contractAddress,
        privatekey,
        nftId,
        cid,
      );
      return result;
    }
    return null;
  } catch (e) {
    if (e instanceof Error) {
      logger.error(`Found error '${e.message}'`);
      logger.info('Exiting...');
      logger.debug(`${e.stack}`);
    } else {
      throw e;
    }
  } finally {
    try {
      if (resolvedWallet !== null) {
        await resolvedWallet.close();
      }
    } catch (e) {
      // Silent error handling
    } finally {
      try {
        if (env !== undefined) {
          await env.down();
          logger.info('Goodbye');
          process.exit(0);
        }
      } catch (e) {
        // Silent error handling
      }
    }
  }
};

// Internal generate datum
const internalGenerateDatum = async (
  providers: any,
  contractAddress: string,
  privatekey: string,
  nftId: string,
  cid: string,
): Promise<any> => {
  const babyHealthApi = await deployOrJoin(
    providers,
    contractAddress,
    privatekey,
  );
  if (babyHealthApi === null) {
    return null;
  }

  try {
    const result = await api.generateDatum(
      babyHealthApi,
      stringToBytes32(nftId),
      stringToBytes32(cid),
    );
    console.log(result);
    return result;
  } finally {
    // Clean up if needed
  }
};

// Get data from datum
export const getDataFromDatum = async (
  config: Config,
  _logger: any,
  contractAddress: string,
  privatekey: string,
  nftId: string,
): Promise<any> => {
  logger = _logger;
  api.setLogger(_logger);

  let env: any;
  const wallet1 = await buildWallet(config, privatekey);
  const wallet = await wallet1.wallet;
  let resolvedWallet: any = null;

  try {
    if (wallet !== null) {
      resolvedWallet = wallet.wallet;
      const providers = await api.configureProviders(resolvedWallet, config);
      const result = await internalGetDataFromDatum(
        providers,
        contractAddress,
        privatekey,
        nftId,
      );
      return result;
    }
    return null;
  } catch (e) {
    if (e instanceof Error) {
      logger.error(`Found error '${e.message}'`);
      logger.info('Exiting...');
      logger.debug(`${e.stack}`);
    } else {
      throw e;
    }
  } finally {
    try {
      if (resolvedWallet !== null) {
        await resolvedWallet.close();
      }
    } catch (e) {
      // Silent error handling
    } finally {
      try {
        if (env !== undefined) {
          await env.down();
          logger.info('Goodbye');
          process.exit(0);
        }
      } catch (e) {
        // Silent error handling
      }
    }
  }
};

// Internal get data from datum
const internalGetDataFromDatum = async (
  providers: any,
  contractAddress: string,
  privatekey: string,
  nftId: string,
): Promise<any> => {
  const babyHealthApi = await deployOrJoin(
    providers,
    contractAddress,
    privatekey,
  );
  if (babyHealthApi === null) {
    return null;
  }

  try {
    const result = await api.getDataFromDatum(
      babyHealthApi,
      stringToBytes32(nftId),
    );
    return result;
  } finally {
    // Clean up if needed
  }
};
