import axios from 'axios';

export default class NetworkService {
  static async getIpAddress(): Promise<string> {
    const response = await axios.get('https://ipinfo.io');
    return response.data.ip;
  }
}
