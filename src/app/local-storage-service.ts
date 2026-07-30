import { Injectable } from '@angular/core';
import * as CryptoJS from 'crypto-js';

export interface IStorageData {
    data: string;
    expireTime: number;
}

const milliseconds = (h: number) => (h * 60 * 60 * 1000);

@Injectable({
    providedIn: 'root'
})
export class LocalStorageService {

    key: string = "656e74657220796f7572207068726173652068657265";
    maxAge: number = milliseconds(24); // Set maxAge to 24 hours

    constructor() { }

    private encrypt(txt: string): string {
        return CryptoJS.AES.encrypt(txt, this.key).toString();
    }

    private decrypt(txtToDecrypt: string): string {
        try {
            const bytes = CryptoJS.AES.decrypt(txtToDecrypt, this.key);
            return bytes.toString(CryptoJS.enc.Utf8);
        } catch (error) {
            console.error('Error decrypting data:', error);
            return '';
        }
    }

    private getItem(key: string): string | null {
        let value = localStorage.getItem(key);
        if (value) {
            try {
                const decryptedValue = this.decrypt(value);
                if (!decryptedValue) {
                    console.error('Decrypted value is empty or invalid:', decryptedValue);
                    return null;
                }
                const result: IStorageData = JSON.parse(decryptedValue);
                if (result.expireTime >= Date.now()) {
                    return result.data;
                } else {
                    this.removeData(key); // Remove expired item
                    console.error('Item has expired:', key);
                }
            } catch (error) {
                console.error('Error parsing or decrypting data for key:', key, error);
            }
        } else {
            console.error('No value found for key:', key);
        }
        return null;
    }


    public saveData(key: string, value: string): void {
        const expireTime = Date.now() + this.maxAge;
        const encryptedValue = this.encrypt(JSON.stringify({ data: value, expireTime }));
        localStorage.setItem(key, encryptedValue);
    }

    public getData(key: string): string | null {
        return this.getItem(key);
    }

    public removeData(key: string): void {
        localStorage.removeItem(key);
    }

    public clearData(): void {
        localStorage.clear();
    }
}
