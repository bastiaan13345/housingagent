import React, { useEffect, useState } from 'react';
import api from '../api';
import toast from 'react-hot-toast';
import Button from '../components/Button';
import Input from '../components/Input';
import Card from '../components/Card';

export default function Profile() {
  const [profile, setProfile] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get('/profile').then(r => setProfile(r.data));
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.put('/profile', profile);
      toast.success('Profile saved successfully');
    } catch (err) {
      toast.error('Failed to save profile');
    }
    setSaving(false);
  };

  const handleChange = (field, value) => {
    setProfile(p => ({ 
      ...p, 
      [field]: value 
    }));
  };

  if (!profile) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-3 border-primary/30 border-t-primary rounded-full animate-spin" />
          <span className="text-sm text-gray-500 font-body">Loading profile...</span>
        </div>
      </div>
    );
  }

  const FormGrid = ({ children }) => (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {children}
    </div>
  );

  const aiProviderOptions = [
    { value: 'openai', label: 'OpenAI' },
    { value: 'ollama', label: 'Ollama (Local)' },
    { value: 'anthropic', label: 'Anthropic Claude' },
    { value: 'google', label: 'Google Gemini' },
    { value: 'azure', label: 'Azure OpenAI' },
    { value: 'custom', label: 'Custom (OpenAI Compatible)' },
  ];

  const languageOptions = [
    { value: 'en', label: 'English' },
    { value: 'nl', label: 'Dutch' },
  ];

  const toneOptions = [
    { value: 'professional', label: 'Professional' },
    { value: 'friendly', label: 'Friendly' },
    { value: 'student', label: 'Student' },
    { value: 'expat', label: 'Expat' },
  ];

  return (
    <div className="max-w-4xl mx-auto pb-12 animate-fade-in">
      {/* Page Header */}
      <div className="mb-10">
        <h1 className="text-4xl font-display font-bold text-gray-900 tracking-tight">Profile</h1>
        <p className="text-lg text-gray-500 mt-2 font-body">Manage your personal information and preferences.</p>
      </div>

      <div className="space-y-8">
        {/* Personal Information */}
        <Card padding="lg">
          <Card.Header className="mb-6">
            <div>
              <Card.Title className="text-xl font-display">Personal Information</Card.Title>
              <Card.Description className="mt-1 font-body text-base">Details used for AI-generated motivation letters.</Card.Description>
            </div>
          </Card.Header>
          <Card.Content>
            <FormGrid>
              <Input
                label="Full Name"
                value={profile.full_name || ''}
                onChange={(e) => handleChange('full_name', e.target.value)}
                placeholder="Jan de Vries"
              />
              <Input
                label="Age"
                type="number"
                value={profile.age || ''}
                onChange={(e) => handleChange('age', parseInt(e.target.value) || '')}
                placeholder="25"
              />
              <Input
                label="Occupation"
                value={profile.occupation || ''}
                onChange={(e) => handleChange('occupation', e.target.value)}
                placeholder="Student / Software Engineer"
              />
              <Input
                label="Employer"
                value={profile.employer || ''}
                onChange={(e) => handleChange('employer', e.target.value)}
                placeholder="University of Groningen"
              />
              <Input
                label="Monthly Net Income (€)"
                type="number"
                value={profile.monthly_income || ''}
                onChange={(e) => handleChange('monthly_income', parseInt(e.target.value) || '')}
                placeholder="2000"
              />
            </FormGrid>
          </Card.Content>
        </Card>

        {/* Moving Details */}
        <Card padding="lg">
          <Card.Header className="mb-6">
            <div>
              <Card.Title className="text-xl font-display">Moving Details</Card.Title>
              <Card.Description className="mt-1 font-body text-base">Information about your current situation and moving plans.</Card.Description>
            </div>
          </Card.Header>
          <Card.Content>
            <FormGrid>
              <Input
                label="Current Living Situation"
                value={profile.current_situation || ''}
                onChange={(e) => handleChange('current_situation', e.target.value)}
                placeholder="Living with parents, sharing a flat..."
                className="md:col-span-2"
              />
              <Input
                label="Reason for Moving"
                value={profile.reason_for_moving || ''}
                onChange={(e) => handleChange('reason_for_moving', e.target.value)}
                placeholder="Starting new job, need my own place"
                className="md:col-span-2"
              />
              <Input
                label="Number of Occupants"
                type="number"
                value={profile.num_occupants || ''}
                onChange={(e) => handleChange('num_occupants', parseInt(e.target.value) || '')}
                placeholder="1"
              />
              <Input
                label="Preferred Move-in Date"
                value={profile.preferred_move_in || ''}
                onChange={(e) => handleChange('preferred_move_in', e.target.value)}
                placeholder="2026-04-01 or Flexible"
              />
            </FormGrid>
          </Card.Content>
        </Card>

        {/* Additional Information */}
        <Card padding="lg">
          <Card.Header className="mb-6">
            <div>
              <Card.Title className="text-xl font-display">Additional Information</Card.Title>
              <Card.Description className="mt-1 font-body text-base">Extra details that landlords might ask for.</Card.Description>
            </div>
          </Card.Header>
          <Card.Content>
            <div className="flex flex-col gap-6">
              <div className="flex flex-wrap gap-8 p-4 bg-gray-50 rounded-xl border border-gray-100">
                <Input.Toggle
                  label="Has Pets"
                  checked={profile.has_pets || false}
                  onChange={() => handleChange('has_pets', !profile.has_pets)}
                />
                <Input.Toggle
                  label="Smoker"
                  checked={profile.is_smoker || false}
                  onChange={() => handleChange('is_smoker', !profile.is_smoker)}
                />
              </div>
              
              {profile.has_pets && (
                <div className="animate-scale-in">
                  <Input
                    label="Pet Description"
                    value={profile.pet_description || ''}
                    onChange={(e) => handleChange('pet_description', e.target.value)}
                    placeholder="One small cat"
                  />
                </div>
              )}

              <Input.Textarea
                label="Additional Notes"
                value={profile.additional_notes || ''}
                onChange={(e) => handleChange('additional_notes', e.target.value)}
                placeholder="Anything else you want landlords to know..."
                rows={3}
              />
            </div>
          </Card.Content>
        </Card>

        {/* Email Settings (SMTP) */}
        <Card padding="lg">
          <Card.Header className="mb-6">
            <div>
              <Card.Title className="text-xl font-display">Email Settings</Card.Title>
              <Card.Description className="mt-1 font-body text-base">Configure SMTP for sending application emails.</Card.Description>
            </div>
          </Card.Header>
          <Card.Content>
            <FormGrid>
              <Input
                label="SMTP Host"
                value={profile.smtp_host || ''}
                onChange={(e) => handleChange('smtp_host', e.target.value)}
                placeholder="smtp.gmail.com"
              />
              <Input
                label="SMTP Port"
                type="number"
                value={profile.smtp_port || ''}
                onChange={(e) => handleChange('smtp_port', parseInt(e.target.value) || '')}
                placeholder="587"
              />
              <Input
                label="SMTP Username"
                value={profile.smtp_user || ''}
                onChange={(e) => handleChange('smtp_user', e.target.value)}
                placeholder="your@email.com"
              />
              <div>
                <Input
                  label="SMTP Password"
                  type="password"
                  value={profile.smtp_password || ''}
                  onChange={(e) => handleChange('smtp_password', e.target.value)}
                  placeholder={profile.has_smtp_password ? '••••••••' : 'Enter password'}
                />
                {profile.has_smtp_password && (
                  <p className="text-xs text-success mt-2 ml-1 font-medium">Password saved securely</p>
                )}
              </div>
              <Input
                label="From Address"
                value={profile.smtp_from || ''}
                onChange={(e) => handleChange('smtp_from', e.target.value)}
                placeholder="your@email.com"
                className="md:col-span-2"
              />
            </FormGrid>
          </Card.Content>
        </Card>

        {/* Telegram Settings */}
        <Card padding="lg">
          <Card.Header className="mb-6">
            <div>
              <Card.Title className="text-xl font-display">Telegram Notifications</Card.Title>
              <Card.Description className="mt-1 font-body text-base">Get instant alerts when new listings match your criteria.</Card.Description>
            </div>
          </Card.Header>
          <Card.Content>
            <FormGrid>
              <div>
                <Input
                  label="Bot Token"
                  type="password"
                  value={profile.telegram_bot_token || ''}
                  onChange={(e) => handleChange('telegram_bot_token', e.target.value)}
                  placeholder={profile.has_telegram ? '••••••••••••••••' : 'Bot token'}
                />
                {profile.has_telegram && (
                  <p className="text-xs text-success mt-2 ml-1 font-medium">Token saved securely</p>
                )}
              </div>
              <Input
                label="Chat ID"
                value={profile.telegram_chat_id || ''}
                onChange={(e) => handleChange('telegram_chat_id', e.target.value)}
                placeholder="123456789"
              />
            </FormGrid>
          </Card.Content>
        </Card>

        {/* AI Provider Settings */}
        <Card padding="lg">
          <Card.Header className="mb-6">
            <div>
              <Card.Title className="text-xl font-display">AI Provider</Card.Title>
              <Card.Description className="mt-1 font-body text-base">Configure how AI generates your motivation letters.</Card.Description>
            </div>
          </Card.Header>
          <Card.Content>
            <FormGrid>
              <Input.Select
                label="AI Provider"
                value={profile.ai_provider || 'openai'}
                onChange={(e) => handleChange('ai_provider', e.target.value)}
                options={aiProviderOptions}
              />
              
              {profile.ai_provider === 'openai' && (
                <div className="animate-fade-in">
                  <Input
                    label="OpenAI API Key"
                    type="password"
                    value={profile.openai_api_key || ''}
                    onChange={(e) => handleChange('openai_api_key', e.target.value)}
                    placeholder={profile.has_openai_key ? '••••••••••••••••' : 'sk-...'}
                  />
                  {profile.has_openai_key && (
                    <p className="text-xs text-success mt-2 ml-1 font-medium">API key saved securely</p>
                  )}
                </div>
              )}

              {profile.ai_provider === 'ollama' && (
                <div className="animate-fade-in md:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Input
                    label="Ollama URL"
                    value={profile.ollama_url || ''}
                    onChange={(e) => handleChange('ollama_url', e.target.value)}
                    placeholder="http://localhost:11434"
                  />
                  <Input
                    label="Ollama Model"
                    value={profile.ollama_model || ''}
                    onChange={(e) => handleChange('ollama_model', e.target.value)}
                    placeholder="llama3"
                  />
                </div>
              )}

              {profile.ai_provider === 'anthropic' && (
                <div className="animate-fade-in">
                  <Input
                    label="Anthropic API Key"
                    type="password"
                    value={profile.anthropic_api_key || ''}
                    onChange={(e) => handleChange('anthropic_api_key', e.target.value)}
                    placeholder={profile.has_anthropic_key ? '••••••••••••••••' : 'sk-ant-...'}
                  />
                  {profile.has_anthropic_key && (
                    <p className="text-xs text-success mt-2 ml-1 font-medium">API key saved securely</p>
                  )}
                </div>
              )}

              {profile.ai_provider === 'google' && (
                <div className="animate-fade-in">
                  <Input
                    label="Google API Key"
                    type="password"
                    value={profile.google_api_key || ''}
                    onChange={(e) => handleChange('google_api_key', e.target.value)}
                    placeholder={profile.has_google_key ? '••••••••••••••••' : 'AIza...'}
                  />
                  {profile.has_google_key && (
                    <p className="text-xs text-success mt-2 ml-1 font-medium">API key saved securely</p>
                  )}
                </div>
              )}

              {profile.ai_provider === 'azure' && (
                <div className="animate-fade-in md:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Input
                    label="Azure OpenAI Endpoint"
                    value={profile.azure_openai_endpoint || ''}
                    onChange={(e) => handleChange('azure_openai_endpoint', e.target.value)}
                    placeholder="https://your-resource.openai.azure.com"
                  />
                  <Input
                    label="Azure OpenAI Key"
                    type="password"
                    value={profile.azure_openai_key || ''}
                    onChange={(e) => handleChange('azure_openai_key', e.target.value)}
                    placeholder={profile.has_azure_key ? '••••••••••••••••' : 'Azure key'}
                  />
                </div>
              )}

              {profile.ai_provider === 'custom' && (
                <div className="animate-fade-in md:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Input
                    label="Custom Provider Name"
                    value={profile.custom_provider_name || ''}
                    onChange={(e) => handleChange('custom_provider_name', e.target.value)}
                    placeholder="LM Studio, LocalAI, etc."
                  />
                  <Input
                    label="Custom Provider URL"
                    value={profile.custom_provider_url || ''}
                    onChange={(e) => handleChange('custom_provider_url', e.target.value)}
                    placeholder="http://localhost:1234/v1"
                  />
                  <Input
                    label="API Key (optional)"
                    type="password"
                    value={profile.custom_provider_key || ''}
                    onChange={(e) => handleChange('custom_provider_key', e.target.value)}
                    placeholder="Leave empty if not required"
                    className="md:col-span-2"
                  />
                </div>
              )}
              
              <Input.Select
                label="Default Language"
                value={profile.language_pref || 'en'}
                onChange={(e) => handleChange('language_pref', e.target.value)}
                options={languageOptions}
              />
              
              <Input.Select
                label="Default Tone"
                value={profile.tone_pref || 'friendly'}
                onChange={(e) => handleChange('tone_pref', e.target.value)}
                options={toneOptions}
              />
            </FormGrid>
          </Card.Content>
        </Card>

        {/* Save Button */}
        <div className="flex justify-end pt-4">
          <Button 
            onClick={handleSave} 
            loading={saving}
            size="lg"
            className="min-w-[160px] shadow-elevated hover:shadow-floating"
          >
            {saving ? 'Saving...' : 'Save Changes'}
          </Button>
        </div>
      </div>
    </div>
  );
}
