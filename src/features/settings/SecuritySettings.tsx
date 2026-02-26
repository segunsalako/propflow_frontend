// Security Settings Component
// src/features/settings/SecuritySettings.tsx

import React, { useState, useEffect } from 'react';
import {
  Shield,
  Key,
  Smartphone,
  Laptop,
  MapPin,
  Clock,
  AlertTriangle,
  Check,
  X,
  Loader2,
  Copy,
  Eye,
  EyeOff,
  RefreshCw,
  LogOut,
  Trash2,
  Globe
} from 'lucide-react';
import { format, formatDistanceToNow } from 'date-fns';
import { settingsApi, SecuritySettings as SecuritySettingsType } from '../../api/settingsApi';
import { useToast } from '../../hooks/useToast';
import { Modal } from '../../components/common/Modal';
import { Badge } from '../../components/common';

export const SecuritySettings: React.FC = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [settings, setSettings] = useState<SecuritySettingsType | null>(null);
  
  // Modal states
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [show2FASetup, setShow2FASetup] = useState(false);
  const [show2FADisable, setShow2FADisable] = useState(false);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      setLoading(true);
      const data = await settingsApi.getSecuritySettings();
      setSettings(data);
    } catch (error) {
      showToast('Failed to load security settings', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleRevokeSession = async (sessionId: string) => {
    try {
      await settingsApi.revokeSession(sessionId);
      setSettings(prev => prev ? {
        ...prev,
        sessions: prev.sessions.filter(s => s.id !== sessionId)
      } : null);
      showToast('Session revoked', 'success');
    } catch (error) {
      showToast('Failed to revoke session', 'error');
    }
  };

  const handleRevokeAllSessions = async () => {
    if (!confirm('This will sign you out of all other devices. Continue?')) return;
    
    try {
      await settingsApi.revokeAllSessions();
      await loadSettings();
      showToast('All other sessions revoked', 'success');
    } catch (error) {
      showToast('Failed to revoke sessions', 'error');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="animate-spin text-violet-600" size={32} />
      </div>
    );
  }

  if (!settings) return null;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-gray-900">Security Settings</h2>
        <p className="text-gray-500 mt-1">Manage your account security and authentication</p>
      </div>

      {/* Password Section */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-gray-100 rounded-lg">
              <Key className="text-gray-600" size={24} />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">Password</h3>
              <p className="text-sm text-gray-500">
                Last changed {formatDistanceToNow(new Date(settings.password_updated_at), { addSuffix: true })}
              </p>
            </div>
          </div>
          <button
            onClick={() => setShowPasswordModal(true)}
            className="px-4 py-2 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50"
          >
            Change Password
          </button>
        </div>
      </div>

      {/* Two-Factor Authentication */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className={`p-3 rounded-lg ${settings.two_factor_enabled ? 'bg-emerald-100' : 'bg-gray-100'}`}>
              <Shield className={settings.two_factor_enabled ? 'text-emerald-600' : 'text-gray-600'} size={24} />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">Two-Factor Authentication</h3>
              <p className="text-sm text-gray-500">
                {settings.two_factor_enabled 
                  ? `Enabled via ${settings.two_factor_method === 'app' ? 'authenticator app' : settings.two_factor_method}` 
                  : 'Add an extra layer of security to your account'
                }
              </p>
            </div>
          </div>
          {settings.two_factor_enabled ? (
            <div className="flex items-center gap-3">
              <Badge variant="success">Enabled</Badge>
              <button
                onClick={() => setShow2FADisable(true)}
                className="px-4 py-2 text-red-600 hover:bg-red-50 font-medium rounded-lg"
              >
                Disable
              </button>
            </div>
          ) : (
            <button
              onClick={() => setShow2FASetup(true)}
              className="px-4 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700"
            >
              Enable 2FA
            </button>
          )}
        </div>
      </div>

      {/* Active Sessions */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <div className="p-6 border-b flex items-center justify-between">
          <div>
            <h3 className="font-semibold text-gray-900">Active Sessions</h3>
            <p className="text-sm text-gray-500">Manage your active sessions across devices</p>
          </div>
          <button
            onClick={handleRevokeAllSessions}
            className="px-4 py-2 text-red-600 hover:bg-red-50 font-medium rounded-lg flex items-center gap-2"
          >
            <LogOut size={18} />
            Sign Out All Other Devices
          </button>
        </div>
        <div className="divide-y">
          {settings.sessions.map(session => (
            <div key={session.id} className="p-4 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="p-2 bg-gray-100 rounded-lg">
                  <Laptop className="text-gray-600" size={20} />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-medium text-gray-900">{session.device}</p>
                    {session.current && (
                      <Badge variant="success" size="sm">Current</Badge>
                    )}
                  </div>
                  <div className="flex items-center gap-4 text-sm text-gray-500 mt-1">
                    <span className="flex items-center gap-1">
                      <MapPin size={14} />
                      {session.location}
                    </span>
                    <span className="flex items-center gap-1">
                      <Globe size={14} />
                      {session.ip_address}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock size={14} />
                      {formatDistanceToNow(new Date(session.last_active), { addSuffix: true })}
                    </span>
                  </div>
                </div>
              </div>
              {!session.current && (
                <button
                  onClick={() => handleRevokeSession(session.id)}
                  className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                >
                  <X size={18} />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Login History */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <div className="p-6 border-b">
          <h3 className="font-semibold text-gray-900">Recent Login Activity</h3>
          <p className="text-sm text-gray-500">Monitor login attempts to your account</p>
        </div>
        <div className="divide-y">
          {settings.login_history.slice(0, 10).map((login, index) => (
            <div key={index} className="p-4 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className={`p-2 rounded-lg ${login.success ? 'bg-emerald-100' : 'bg-red-100'}`}>
                  {login.success ? (
                    <Check className="text-emerald-600" size={20} />
                  ) : (
                    <AlertTriangle className="text-red-600" size={20} />
                  )}
                </div>
                <div>
                  <p className="font-medium text-gray-900">
                    {login.success ? 'Successful login' : 'Failed login attempt'}
                  </p>
                  <div className="flex items-center gap-4 text-sm text-gray-500 mt-1">
                    <span>{login.device}</span>
                    <span>{login.location}</span>
                    <span>{login.ip_address}</span>
                  </div>
                </div>
              </div>
              <span className="text-sm text-gray-500">
                {format(new Date(login.timestamp), 'MMM d, h:mm a')}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Password Change Modal */}
      <ChangePasswordModal
        isOpen={showPasswordModal}
        onClose={() => setShowPasswordModal(false)}
        onSuccess={() => {
          setShowPasswordModal(false);
          loadSettings();
        }}
      />

      {/* 2FA Setup Modal */}
      <TwoFactorSetupModal
        isOpen={show2FASetup}
        onClose={() => setShow2FASetup(false)}
        onSuccess={() => {
          setShow2FASetup(false);
          loadSettings();
        }}
      />

      {/* 2FA Disable Modal */}
      <TwoFactorDisableModal
        isOpen={show2FADisable}
        onClose={() => setShow2FADisable(false)}
        onSuccess={() => {
          setShow2FADisable(false);
          loadSettings();
        }}
      />
    </div>
  );
};

// Change Password Modal
interface ChangePasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const ChangePasswordModal: React.FC<ChangePasswordModalProps> = ({
  isOpen,
  onClose,
  onSuccess
}) => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [showPasswords, setShowPasswords] = useState(false);
  const [formData, setFormData] = useState({
    current_password: '',
    new_password: '',
    confirm_password: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (formData.new_password !== formData.confirm_password) {
      showToast('Passwords do not match', 'error');
      return;
    }

    if (formData.new_password.length < 8) {
      showToast('Password must be at least 8 characters', 'error');
      return;
    }

    try {
      setLoading(true);
      await settingsApi.changePassword({
        current_password: formData.current_password,
        new_password: formData.new_password
      });
      showToast('Password changed successfully', 'success');
      setFormData({ current_password: '', new_password: '', confirm_password: '' });
      onSuccess();
    } catch (error: any) {
      showToast(error.message || 'Failed to change password', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Change Password">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Current Password
          </label>
          <div className="relative">
            <input
              type={showPasswords ? 'text' : 'password'}
              value={formData.current_password}
              onChange={(e) => setFormData(prev => ({ ...prev, current_password: e.target.value }))}
              required
              className="w-full px-3 py-2 pr-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
            <button
              type="button"
              onClick={() => setShowPasswords(!showPasswords)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
            >
              {showPasswords ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            New Password
          </label>
          <input
            type={showPasswords ? 'text' : 'password'}
            value={formData.new_password}
            onChange={(e) => setFormData(prev => ({ ...prev, new_password: e.target.value }))}
            required
            minLength={8}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Confirm New Password
          </label>
          <input
            type={showPasswords ? 'text' : 'password'}
            value={formData.confirm_password}
            onChange={(e) => setFormData(prev => ({ ...prev, confirm_password: e.target.value }))}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          />
        </div>

        <div className="flex justify-end gap-3 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="px-4 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700 disabled:opacity-50 flex items-center gap-2"
          >
            {loading && <Loader2 size={16} className="animate-spin" />}
            Change Password
          </button>
        </div>
      </form>
    </Modal>
  );
};

// 2FA Setup Modal
interface TwoFactorSetupModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const TwoFactorSetupModal: React.FC<TwoFactorSetupModalProps> = ({
  isOpen,
  onClose,
  onSuccess
}) => {
  const { showToast } = useToast();
  const [step, setStep] = useState(1);
  const [method, setMethod] = useState<'app' | 'sms'>('app');
  const [setupData, setSetupData] = useState<{ secret?: string; qr_code?: string; backup_codes?: string[] } | null>(null);
  const [verificationCode, setVerificationCode] = useState('');
  const [loading, setLoading] = useState(false);

  const handleEnable = async () => {
    try {
      setLoading(true);
      const data = await settingsApi.enableTwoFactor(method);
      setSetupData(data);
      setStep(2);
    } catch (error) {
      showToast('Failed to setup 2FA', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async () => {
    try {
      setLoading(true);
      await settingsApi.verifyTwoFactor(verificationCode);
      showToast('Two-factor authentication enabled', 'success');
      setStep(3);
    } catch (error) {
      showToast('Invalid verification code', 'error');
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    showToast('Copied to clipboard', 'success');
  };

  const handleClose = () => {
    setStep(1);
    setSetupData(null);
    setVerificationCode('');
    onClose();
    if (step === 3) onSuccess();
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Set Up Two-Factor Authentication" size="lg">
      {step === 1 && (
        <div className="space-y-4">
          <p className="text-gray-600">Choose your preferred 2FA method:</p>
          
          <div className="space-y-3">
            <button
              onClick={() => setMethod('app')}
              className={`w-full p-4 border rounded-lg text-left ${
                method === 'app' ? 'border-violet-500 bg-violet-50' : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <div className="flex items-center gap-3">
                <Smartphone className={method === 'app' ? 'text-violet-600' : 'text-gray-400'} size={24} />
                <div>
                  <p className="font-medium text-gray-900">Authenticator App</p>
                  <p className="text-sm text-gray-500">Use Google Authenticator, Authy, or similar</p>
                </div>
              </div>
            </button>
            
            <button
              onClick={() => setMethod('sms')}
              className={`w-full p-4 border rounded-lg text-left ${
                method === 'sms' ? 'border-violet-500 bg-violet-50' : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <div className="flex items-center gap-3">
                <Smartphone className={method === 'sms' ? 'text-violet-600' : 'text-gray-400'} size={24} />
                <div>
                  <p className="font-medium text-gray-900">SMS</p>
                  <p className="text-sm text-gray-500">Receive codes via text message</p>
                </div>
              </div>
            </button>
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <button onClick={handleClose} className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg">
              Cancel
            </button>
            <button
              onClick={handleEnable}
              disabled={loading}
              className="px-4 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700 disabled:opacity-50"
            >
              Continue
            </button>
          </div>
        </div>
      )}

      {step === 2 && setupData && (
        <div className="space-y-4">
          {method === 'app' && setupData.qr_code && (
            <>
              <p className="text-gray-600">Scan this QR code with your authenticator app:</p>
              <div className="flex justify-center p-4 bg-gray-50 rounded-lg">
                <img src={setupData.qr_code} alt="QR Code" className="w-48 h-48" />
              </div>
              <div className="flex items-center gap-2 p-3 bg-gray-100 rounded-lg">
                <code className="flex-1 text-sm font-mono">{setupData.secret}</code>
                <button onClick={() => copyToClipboard(setupData.secret!)} className="p-1 hover:bg-gray-200 rounded">
                  <Copy size={16} />
                </button>
              </div>
            </>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Enter verification code
            </label>
            <input
              type="text"
              value={verificationCode}
              onChange={(e) => setVerificationCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
              placeholder="000000"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500 text-center text-2xl tracking-widest"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <button onClick={() => setStep(1)} className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg">
              Back
            </button>
            <button
              onClick={handleVerify}
              disabled={loading || verificationCode.length !== 6}
              className="px-4 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700 disabled:opacity-50"
            >
              Verify
            </button>
          </div>
        </div>
      )}

      {step === 3 && setupData?.backup_codes && (
        <div className="space-y-4">
          <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg">
            <div className="flex gap-3">
              <AlertTriangle className="text-amber-600 flex-shrink-0" size={20} />
              <div>
                <p className="font-medium text-amber-800">Save your backup codes</p>
                <p className="text-sm text-amber-700 mt-1">
                  These codes can be used to access your account if you lose your 2FA device.
                  Store them somewhere safe.
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 p-4 bg-gray-50 rounded-lg font-mono text-sm">
            {setupData.backup_codes.map((code, i) => (
              <div key={i} className="p-2 bg-white rounded border">{code}</div>
            ))}
          </div>

          <button
            onClick={() => copyToClipboard(setupData.backup_codes!.join('\n'))}
            className="w-full px-4 py-2 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 flex items-center justify-center gap-2"
          >
            <Copy size={18} />
            Copy All Codes
          </button>

          <div className="flex justify-end">
            <button
              onClick={handleClose}
              className="px-6 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </Modal>
  );
};

// 2FA Disable Modal
interface TwoFactorDisableModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const TwoFactorDisableModal: React.FC<TwoFactorDisableModalProps> = ({
  isOpen,
  onClose,
  onSuccess
}) => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [password, setPassword] = useState('');

  const handleDisable = async () => {
    try {
      setLoading(true);
      await settingsApi.disableTwoFactor(password);
      showToast('Two-factor authentication disabled', 'success');
      setPassword('');
      onSuccess();
    } catch (error) {
      showToast('Invalid password', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Disable Two-Factor Authentication">
      <div className="space-y-4">
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
          <div className="flex gap-3">
            <AlertTriangle className="text-red-600 flex-shrink-0" size={20} />
            <div>
              <p className="font-medium text-red-800">Warning</p>
              <p className="text-sm text-red-700 mt-1">
                Disabling 2FA will make your account less secure. Make sure you want to proceed.
              </p>
            </div>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Enter your password to confirm
          </label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          />
        </div>

        <div className="flex justify-end gap-3 pt-4">
          <button onClick={onClose} className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg">
            Cancel
          </button>
          <button
            onClick={handleDisable}
            disabled={loading || !password}
            className="px-4 py-2 bg-red-600 text-white font-medium rounded-lg hover:bg-red-700 disabled:opacity-50"
          >
            Disable 2FA
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default SecuritySettings;
