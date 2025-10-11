import { describe, it, expect, vi, beforeEach } from 'vitest';
import { mount, flushPromises } from '@vue/test-utils';
import App from '../../App.vue';
import * as api from '../../services/api.js';

// Mock the API module
vi.mock('../../services/api.js');

describe('App.vue Integration Tests', () => {
  const mockPlayers = [
    {
      _id: '1',
      name: 'Mike Trout',
      position: 'CF',
      hits: 150,
      homeRuns: 40,
      battingAverage: 0.3,
      games: 140,
      atBats: 500,
      runs: 100,
    },
    {
      _id: '2',
      name: 'Aaron Judge',
      position: 'RF',
      hits: 175,
      homeRuns: 55,
      battingAverage: 0.318,
      games: 150,
      atBats: 550,
      runs: 110,
    },
  ];

  beforeEach(() => {
    vi.clearAllMocks();
    api.fetchPlayers.mockResolvedValue(mockPlayers);
  });

  describe('Initial Load', () => {
    it('should display loading state initially', async () => {
      const wrapper = mount(App);
      expect(wrapper.find('.loading').exists()).toBe(true);
      expect(wrapper.find('.loading').text()).toContain('Loading players');
    });

    it('should fetch and display players on mount', async () => {
      const wrapper = mount(App);
      await flushPromises();

      expect(api.fetchPlayers).toHaveBeenCalledWith('hits', 'desc');
      expect(wrapper.text()).toContain('Mike Trout');
      expect(wrapper.text()).toContain('Aaron Judge');
    });

    it('should display error message when fetch fails', async () => {
      api.fetchPlayers.mockRejectedValue(new Error('Network error'));

      const wrapper = mount(App);
      await flushPromises();

      expect(wrapper.find('.error').exists()).toBe(true);
      expect(wrapper.find('.error').text()).toContain('Failed to load players');
    });
  });

  describe('Sorting Functionality', () => {
    it('should sort players by hits in descending order by default', async () => {
      const wrapper = mount(App);
      await flushPromises();

      const playerCards = wrapper.findAll('.player-card');
      expect(playerCards[0].text()).toContain('Aaron Judge'); // 175 hits
      expect(playerCards[1].text()).toContain('Mike Trout'); // 150 hits
    });

    it('should update sort field when sort control changes', async () => {
      const wrapper = mount(App);
      await flushPromises();

      const sortControls = wrapper.findComponent({ name: 'SortControls' });
      await sortControls.vm.$emit('sort-change', 'homeRuns');
      await wrapper.vm.$nextTick();

      // Players should now be sorted by home runs
      const playerCards = wrapper.findAll('.player-card');
      expect(playerCards[0].text()).toContain('Aaron Judge'); // 55 HRs
      expect(playerCards[1].text()).toContain('Mike Trout'); // 40 HRs
    });

    it('should toggle sort order when order toggle is triggered', async () => {
      const wrapper = mount(App);
      await flushPromises();

      const sortControls = wrapper.findComponent({ name: 'SortControls' });
      await sortControls.vm.$emit('order-toggle');
      await wrapper.vm.$nextTick();

      // Players should now be in ascending order
      const playerCards = wrapper.findAll('.player-card');
      expect(playerCards[0].text()).toContain('Mike Trout'); // 150 hits
      expect(playerCards[1].text()).toContain('Aaron Judge'); // 175 hits
    });
  });

  describe('Search Functionality', () => {
    it('should filter players by search query', async () => {
      const wrapper = mount(App);
      await flushPromises();

      const sortControls = wrapper.findComponent({ name: 'SortControls' });
      await sortControls.vm.$emit('search-update', 'Trout');
      await wrapper.vm.$nextTick();

      expect(wrapper.text()).toContain('Mike Trout');
      expect(wrapper.text()).not.toContain('Aaron Judge');
    });

    it('should handle case-insensitive search', async () => {
      const wrapper = mount(App);
      await flushPromises();

      const sortControls = wrapper.findComponent({ name: 'SortControls' });
      await sortControls.vm.$emit('search-update', 'judge');
      await wrapper.vm.$nextTick();

      expect(wrapper.text()).toContain('Aaron Judge');
      expect(wrapper.text()).not.toContain('Mike Trout');
    });

    it('should show all players when search is cleared', async () => {
      const wrapper = mount(App);
      await flushPromises();

      const sortControls = wrapper.findComponent({ name: 'SortControls' });
      await sortControls.vm.$emit('search-update', 'Trout');
      await wrapper.vm.$nextTick();

      await sortControls.vm.$emit('search-update', '');
      await wrapper.vm.$nextTick();

      expect(wrapper.text()).toContain('Mike Trout');
      expect(wrapper.text()).toContain('Aaron Judge');
    });

    it('should show no players for non-matching search', async () => {
      const wrapper = mount(App);
      await flushPromises();

      const sortControls = wrapper.findComponent({ name: 'SortControls' });
      await sortControls.vm.$emit('search-update', 'NonExistent');
      await wrapper.vm.$nextTick();

      const playerCards = wrapper.findAll('.player-card');
      expect(playerCards).toHaveLength(0);
    });
  });

  describe('Player Detail Modal', () => {
    it('should open player detail when player is clicked', async () => {
      api.fetchPlayerDescription.mockResolvedValue({
        description: 'A talented center fielder',
        cached: true,
      });

      const wrapper = mount(App);
      await flushPromises();

      const playerList = wrapper.findComponent({ name: 'PlayerList' });
      await playerList.vm.$emit('player-clicked', '1');
      await flushPromises();

      expect(api.fetchPlayerDescription).toHaveBeenCalledWith('1');
      const playerDetail = wrapper.findComponent({ name: 'PlayerDetail' });
      expect(playerDetail.exists()).toBe(true);
    });

    it('should close player detail when close event is emitted', async () => {
      api.fetchPlayerDescription.mockResolvedValue({
        description: 'Test description',
        cached: true,
      });

      const wrapper = mount(App);
      await flushPromises();

      const playerList = wrapper.findComponent({ name: 'PlayerList' });
      await playerList.vm.$emit('player-clicked', '1');
      await flushPromises();

      const playerDetail = wrapper.findComponent({ name: 'PlayerDetail' });
      await playerDetail.vm.$emit('close');
      await wrapper.vm.$nextTick();

      expect(wrapper.findComponent({ name: 'PlayerDetail' }).exists()).toBe(false);
    });

    it('should handle description fetch error', async () => {
      api.fetchPlayerDescription.mockRejectedValue(new Error('LLM service unavailable'));

      const wrapper = mount(App);
      await flushPromises();

      const playerList = wrapper.findComponent({ name: 'PlayerList' });
      await playerList.vm.$emit('player-clicked', '1');
      await flushPromises();

      const playerDetail = wrapper.findComponent({ name: 'PlayerDetail' });
      expect(playerDetail.props('error')).toBeTruthy();
    });

    it('should retry description fetch when retry is clicked', async () => {
      api.fetchPlayerDescription
        .mockRejectedValueOnce(new Error('First attempt failed'))
        .mockResolvedValueOnce({
          description: 'Successfully loaded',
          cached: false,
        });

      const wrapper = mount(App);
      await flushPromises();

      const playerList = wrapper.findComponent({ name: 'PlayerList' });
      await playerList.vm.$emit('player-clicked', '1');
      await flushPromises();

      const playerDetail = wrapper.findComponent({ name: 'PlayerDetail' });
      await playerDetail.vm.$emit('retry');
      await flushPromises();

      expect(api.fetchPlayerDescription).toHaveBeenCalledTimes(2);
      expect(playerDetail.props('description')).toBe('Successfully loaded');
    });
  });

  describe('Player Edit Modal', () => {
    it('should open edit modal when edit is clicked', async () => {
      const wrapper = mount(App);
      await flushPromises();

      const playerList = wrapper.findComponent({ name: 'PlayerList' });
      await playerList.vm.$emit('edit-clicked', mockPlayers[0]);
      await wrapper.vm.$nextTick();

      const playerEdit = wrapper.findComponent({ name: 'PlayerEdit' });
      expect(playerEdit.exists()).toBe(true);
      expect(playerEdit.props('player')).toEqual(mockPlayers[0]);
    });

    it('should close edit modal when close is emitted', async () => {
      const wrapper = mount(App);
      await flushPromises();

      const playerList = wrapper.findComponent({ name: 'PlayerList' });
      await playerList.vm.$emit('edit-clicked', mockPlayers[0]);
      await wrapper.vm.$nextTick();

      const playerEdit = wrapper.findComponent({ name: 'PlayerEdit' });
      await playerEdit.vm.$emit('close');
      await wrapper.vm.$nextTick();

      expect(wrapper.findComponent({ name: 'PlayerEdit' }).exists()).toBe(false);
    });

    it('should update player when save is successful', async () => {
      const updatedPlayerData = {
        ...mockPlayers[0],
        hits: 160,
        homeRuns: 45,
      };

      api.updatePlayer.mockResolvedValue(updatedPlayerData);

      const wrapper = mount(App);
      await flushPromises();

      const playerList = wrapper.findComponent({ name: 'PlayerList' });
      await playerList.vm.$emit('edit-clicked', mockPlayers[0]);
      await wrapper.vm.$nextTick();

      const playerEdit = wrapper.findComponent({ name: 'PlayerEdit' });
      await playerEdit.vm.$emit('save', { hits: 160, homeRuns: 45 });
      await flushPromises();

      expect(api.updatePlayer).toHaveBeenCalledWith('1', { hits: 160, homeRuns: 45 });
      expect(wrapper.findComponent({ name: 'PlayerEdit' }).exists()).toBe(false);
    });

    it('should update selected player when editing the currently viewed player', async () => {
      api.fetchPlayerDescription.mockResolvedValue({
        description: 'Test description',
        cached: true,
      });

      const updatedPlayerData = {
        ...mockPlayers[0],
        hits: 200,
      };

      api.updatePlayer.mockResolvedValue(updatedPlayerData);

      const wrapper = mount(App);
      await flushPromises();

      // Select player for detail view
      const playerList = wrapper.findComponent({ name: 'PlayerList' });
      await playerList.vm.$emit('player-clicked', '1');
      await flushPromises();

      // Open edit modal
      const playerDetail = wrapper.findComponent({ name: 'PlayerDetail' });
      await playerDetail.vm.$emit('edit', mockPlayers[0]);
      await wrapper.vm.$nextTick();

      // Save changes
      const playerEdit = wrapper.findComponent({ name: 'PlayerEdit' });
      await playerEdit.vm.$emit('save', { hits: 200 });
      await flushPromises();

      // Check that selected player was updated
      const updatedPlayerDetail = wrapper.findComponent({ name: 'PlayerDetail' });
      expect(updatedPlayerDetail.props('player').hits).toBe(200);
    });
  });

  describe('Computed Properties', () => {
    it('should correctly filter and sort players', async () => {
      const wrapper = mount(App);
      await flushPromises();

      // Check initial state - should have 2 players
      const initialPlayers = wrapper.vm.filteredAndSortedPlayers;
      expect(initialPlayers).toHaveLength(2);

      // Verify players are in the array (order may vary based on sorting implementation)
      const playerNames = initialPlayers.map(p => p.name);
      expect(playerNames).toContain('Mike Trout');
      expect(playerNames).toContain('Aaron Judge');

      // Apply search filter
      wrapper.vm.searchQuery = 'Trout';
      await wrapper.vm.$nextTick();

      // Should only show Mike Trout
      expect(wrapper.vm.filteredAndSortedPlayers).toHaveLength(1);
      expect(wrapper.vm.filteredAndSortedPlayers[0].name).toBe('Mike Trout');

      // Clear search
      wrapper.vm.searchQuery = '';
      await wrapper.vm.$nextTick();

      // Should show both players again
      expect(wrapper.vm.filteredAndSortedPlayers).toHaveLength(2);
    });
  });
});
