'use client';

import { ComplaintRecord } from '../types/complaint';

const LGA_CODES: Record<string, string> = {
  'asa': 'ASA',
  'baruten': 'BAR',
  'edu': 'EDU',
  'ekiti': 'EKI',
  'ifelodun': 'IFE',
  'ilorin east': 'ILE',
  'ilorin south': 'ILS',
  'ilorin west': 'ILW',
  'irepodun': 'IRE',
  'isin': 'ISI',
  'kaiama': 'KAI',
  'moro': 'MOR',
  'offa': 'OFF',
  'oke ero': 'OKE',
  'oyun': 'OYU',
  'patigi': 'PAT'
};

// Browser localStorage implementation as fallback
export class LocalStorageService {
  private static readonly STORAGE_KEY = 'accessly_complaints';

  static saveComplaint(complaint: ComplaintRecord): void {
    try {
      const complaints = this.getAllComplaints();
      complaints.push(complaint);
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(complaints));
    } catch (error) {
      console.error('Failed to save complaint to localStorage:', error);
      throw new Error('Unable to save complaint. Please try again.');
    }
  }

  static getComplaint(referenceNumber: string): ComplaintRecord | null {
    try {
      const complaints = this.getAllComplaints();
      return complaints.find(
        complaint => complaint.referenceNumber.toUpperCase() === referenceNumber.trim().toUpperCase()
      ) || null;
    } catch (error) {
      console.error('Failed to retrieve complaint from localStorage:', error);
      return null;
    }
  }

  static getAllComplaints(): ComplaintRecord[] {
    try {
      const data = localStorage.getItem(this.STORAGE_KEY);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Failed to retrieve complaints from localStorage:', error);
      return [];
    }
  }

  static generateReferenceNumber(lga: string): string {
    const normalizedLga = lga.trim().toLowerCase();
    const lgaCode = LGA_CODES[normalizedLga];

    if (!lgaCode) {
      throw new Error('Please select a valid Kwara State Local Government Area.');
    }

    const prefix = `ACL-KW-${lgaCode}-`;
    const complaints = this.getAllComplaints();

    const existingNumbers = complaints
      .filter(complaint => complaint.referenceNumber.startsWith(prefix))
      .map(complaint => {
        const match = complaint.referenceNumber.match(/-(\d+)$/);
        return match ? Number(match[1]) : 0;
      });

    const nextNumber = Math.max(0, ...existingNumbers) + 1;

    return `${prefix}${String(nextNumber).padStart(2, '0')}`;
  }

  static isAvailable(): boolean {
    try {
      const testKey = 'accessly_storage_test';
      localStorage.setItem(testKey, 'test');
      localStorage.removeItem(testKey);
      return true;
    } catch (error) {
      return false;
    }
  }
}

// Service abstraction for future shared database integration
export class ComplaintStorageService {
  static async saveComplaint(complaint: ComplaintRecord): Promise<void> {
    if (LocalStorageService.isAvailable()) {
      LocalStorageService.saveComplaint(complaint);
    } else {
      throw new Error('Storage is not available. Please enable localStorage or contact support.');
    }
  }

  static async getComplaint(referenceNumber: string): Promise<ComplaintRecord | null> {
    if (LocalStorageService.isAvailable()) {
      return LocalStorageService.getComplaint(referenceNumber);
    }
    return null;
  }

  static async getAllComplaints(): Promise<ComplaintRecord[]> {
    if (LocalStorageService.isAvailable()) {
      return LocalStorageService.getAllComplaints();
    }
    return [];
  }

  static generateReferenceNumber(lga: string): string {
    return LocalStorageService.generateReferenceNumber(lga);
  }
}
