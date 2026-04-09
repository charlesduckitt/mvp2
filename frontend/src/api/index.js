import client from './client'

// ─── Auth ─────────────────────────────────────────────────────────────────────
export const authApi = {
  register: (data) => client.post('/auth/register', data),
  login:    (data) => client.post('/auth/login', data),
  me:       ()     => client.get('/auth/me'),
}

// ─── Influencers ──────────────────────────────────────────────────────────────
export const influencerApi = {
  list:      (params) => client.get('/influencers', { params }),
  getMe:     ()       => client.get('/influencers/me'),
  updateMe:  (data)   => client.put('/influencers/me', data),
  getById:   (id)     => client.get(`/influencers/${id}`),
}

// ─── Campaigns ────────────────────────────────────────────────────────────────
export const campaignApi = {
  list:     ()       => client.get('/campaigns'),
  mine:     ()       => client.get('/campaigns/mine'),
  create:   (data)   => client.post('/campaigns', data),
  getById:  (id)     => client.get(`/campaigns/${id}`),
  update:   (id, d)  => client.put(`/campaigns/${id}`, d),
  remove:   (id)     => client.delete(`/campaigns/${id}`),
}

// ─── Matching ─────────────────────────────────────────────────────────────────
export const matchingApi = {
  run:             (campaignId)        => client.post(`/matching/run/${campaignId}`),
  byCampaign:      (campaignId)        => client.get(`/matching/campaign/${campaignId}`),
  myMatches:       ()                  => client.get('/matching/influencer/me'),
  updateStatus:    (matchId, status)   => client.patch(`/matching/${matchId}`, { status }),
}

// ─── Proposals ────────────────────────────────────────────────────────────────
export const proposalApi = {
  generate: (campaign_id, influencer_id) =>
    client.post('/proposals/generate', { campaign_id, influencer_id }),
}

// ─── Deals ────────────────────────────────────────────────────────────────────
export const dealApi = {
  list:     ()          => client.get('/deals'),
  getById:  (id)        => client.get(`/deals/${id}`),
  create:   (data)      => client.post('/deals', data),
  update:   (id, data)  => client.patch(`/deals/${id}`, data),
}

// ─── Messages ─────────────────────────────────────────────────────────────────
export const messageApi = {
  send:           (data)   => client.post('/messages', data),
  conversation:   (userId) => client.get(`/messages/conversation/${userId}`),
  inbox:          ()       => client.get('/messages/inbox'),
  unreadCount:    ()       => client.get('/messages/unread/count'),
}
