import UserModel from '../models/User.js';
import { decryptData } from '../utils/decryption.js';
import { PinataSDK } from 'pinata';
import { PINATA_JWT } from '../config/serverConfig.js';

const pinata = new PinataSDK({
  pinataJwt: PINATA_JWT,
  pinataGateway: 'gateway.pinata.cloud',
});

async function returnIpfsResponse(ipfsHash) {
  const response = await pinata.gateways.public.get(ipfsHash);
  return response.data;
}

export async function getImageController(req, res, next) {
  try {
    const address = req.address;
    const userAddress = address.toLowerCase();
    const user = await UserModel.findOne({ userAddress });

    if (!user) {
      return res.status(404).json({ message: 'User does not exist' });
    }

    const { page, limit } = req.query;
    const pageNumber = parseInt(page) || 1;
    const limitNumber = parseInt(limit) || 1;

    if (pageNumber < 1 || limitNumber < 1) {
      return res.status(400).json({ message: 'Invalid pagination parameters' });
    }

    const startIndex = (pageNumber - 1) * limitNumber;
    const endIndex = pageNumber * limitNumber;

    const ipfsHashArray = req.body.slice(startIndex, Math.min(req.body.length, endIndex));
    const decryptedImageArr = [];

    if (ipfsHashArray.length !== 0) {
      const encryptedDataArr = await Promise.all(
        ipfsHashArray.map(async (ipfsHash) => {
          return await returnIpfsResponse(ipfsHash);
        })
      );

      for (const img of encryptedDataArr) {
        const decryptedImgData = decryptData(img.encryptedData, img.iv, user.encryptionKey);
        decryptedImageArr.push(decryptedImgData.toString('base64'));
      }
    }

    res.status(200).json({ message: 'Image Sent', decryptedImageArr });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Internal Server Error' });
  }
}
