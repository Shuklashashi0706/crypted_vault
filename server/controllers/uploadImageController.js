import { PinataSDK } from 'pinata';
import UserModel from '../models/User.js';
import { PINATA_JWT } from '../config/serverConfig.js';
import { generateEncryptionKey } from '../utils/generateKey.js';
import { encryptFile } from '../utils/encryption.js';

const pinata = new PinataSDK({ pinataJwt: PINATA_JWT });

export async function uploadImageController(req, res, next) {
  try {
    const address = req.address;
    const userAddress = address.toLowerCase();
    const user = await UserModel.findOne({ userAddress });

    if (!user) {
      return res.status(404).json({ message: 'User does not exist' });
    }

    if (user.encryptionKey === null) {
      const encryptionKey = generateEncryptionKey(32);
      user.encryptionKey = encryptionKey;
      await user.save();
    }

    const { encryptedData, iv } = encryptFile(req.file.buffer, user.encryptionKey);

    const resPinata = await pinata.upload.public.json({ encryptedData, iv });

    res.status(200).json({ ipfsHash: resPinata.cid, message: 'Image Uploaded' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Internal Server Error' });
  }
}
