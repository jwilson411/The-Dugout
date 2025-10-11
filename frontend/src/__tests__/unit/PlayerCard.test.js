import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import PlayerCard from '../../components/PlayerCard.vue';

describe('PlayerCard.vue', () => {
  const mockPlayer = {
    _id: '123',
    name: 'Mike Trout',
    position: 'CF',
    games: 140,
    atBats: 500,
    runs: 100,
    hits: 150,
    doubles: 30,
    triples: 5,
    homeRuns: 40,
    rbi: 95,
    battingAverage: 0.3,
    onBasePercentage: 0.42,
    sluggingPercentage: 0.6,
    onBasePlusSlugging: 1.02,
  };

  it('renders player name correctly', () => {
    const wrapper = mount(PlayerCard, {
      props: { player: mockPlayer },
    });

    expect(wrapper.find('.player-name').text()).toBe('Mike Trout');
  });

  it('renders player position when available', () => {
    const wrapper = mount(PlayerCard, {
      props: { player: mockPlayer },
    });

    expect(wrapper.find('.player-position').text()).toBe('CF');
  });

  it('does not render position when not provided', () => {
    const playerWithoutPosition = { ...mockPlayer, position: undefined };
    const wrapper = mount(PlayerCard, {
      props: { player: playerWithoutPosition },
    });

    expect(wrapper.find('.player-position').exists()).toBe(false);
  });

  it('renders all basic stats correctly', () => {
    const wrapper = mount(PlayerCard, {
      props: { player: mockPlayer },
    });

    const stats = wrapper.findAll('.stat-value');
    expect(stats.some(s => s.text() === '140')).toBe(true); // games
    expect(stats.some(s => s.text() === '500')).toBe(true); // atBats
    expect(stats.some(s => s.text() === '100')).toBe(true); // runs
    expect(stats.some(s => s.text() === '150')).toBe(true); // hits
    expect(stats.some(s => s.text() === '40')).toBe(true); // homeRuns
  });

  it('formats batting average to 3 decimal places', () => {
    const wrapper = mount(PlayerCard, {
      props: { player: mockPlayer },
    });

    const stats = wrapper.findAll('.stat-value');
    expect(stats.some(s => s.text() === '0.300')).toBe(true);
  });

  it('renders advanced stats when available', () => {
    const wrapper = mount(PlayerCard, {
      props: { player: mockPlayer },
    });

    const stats = wrapper.findAll('.stat-value');
    expect(stats.some(s => s.text() === '0.420')).toBe(true); // OBP
    expect(stats.some(s => s.text() === '0.600')).toBe(true); // SLG
    expect(stats.some(s => s.text() === '1.020')).toBe(true); // OPS
  });

  it('does not render advanced stats when not available', () => {
    const playerWithoutAdvancedStats = {
      ...mockPlayer,
      onBasePercentage: undefined,
      sluggingPercentage: undefined,
      onBasePlusSlugging: undefined,
    };

    const wrapper = mount(PlayerCard, {
      props: { player: playerWithoutAdvancedStats },
    });

    const labels = wrapper.findAll('.stat-label');
    expect(labels.some(l => l.text() === 'OBP')).toBe(false);
    expect(labels.some(l => l.text() === 'SLG')).toBe(false);
    expect(labels.some(l => l.text() === 'OPS')).toBe(false);
  });

  it('displays 0 for missing optional stats', () => {
    const playerWithMissingStats = {
      ...mockPlayer,
      doubles: undefined,
      triples: undefined,
      rbi: undefined,
    };

    const wrapper = mount(PlayerCard, {
      props: { player: playerWithMissingStats },
    });

    const stats = wrapper.findAll('.stat-value');
    // Should show 0 for missing stats
    expect(wrapper.text()).toContain('0');
  });

  it('emits player-clicked event with player ID when card is clicked', async () => {
    const wrapper = mount(PlayerCard, {
      props: { player: mockPlayer },
    });

    await wrapper.find('.player-card').trigger('click');

    expect(wrapper.emitted('player-clicked')).toBeTruthy();
    expect(wrapper.emitted('player-clicked')[0]).toEqual(['123']);
  });

  it('emits edit-clicked event with player object when edit button is clicked', async () => {
    const wrapper = mount(PlayerCard, {
      props: { player: mockPlayer },
    });

    await wrapper.find('.edit-icon').trigger('click');

    expect(wrapper.emitted('edit-clicked')).toBeTruthy();
    expect(wrapper.emitted('edit-clicked')[0]).toEqual([mockPlayer]);
  });

  it('edit button click does not trigger player-clicked event', async () => {
    const wrapper = mount(PlayerCard, {
      props: { player: mockPlayer },
    });

    await wrapper.find('.edit-icon').trigger('click');

    expect(wrapper.emitted('player-clicked')).toBeFalsy();
  });

  it('renders edit button', () => {
    const wrapper = mount(PlayerCard, {
      props: { player: mockPlayer },
    });

    const editButton = wrapper.find('.edit-icon');
    expect(editButton.exists()).toBe(true);
    expect(editButton.attributes('title')).toBe('Edit player');
  });

  it('applies correct CSS classes', () => {
    const wrapper = mount(PlayerCard, {
      props: { player: mockPlayer },
    });

    expect(wrapper.classes()).toContain('player-card');
    expect(wrapper.find('.player-header').exists()).toBe(true);
    expect(wrapper.find('.player-stats').exists()).toBe(true);
  });

  it('handles player with zero stats', () => {
    const zeroStatsPlayer = {
      _id: '456',
      name: 'Rookie Player',
      hits: 0,
      homeRuns: 0,
      battingAverage: 0.0,
      games: 0,
      atBats: 0,
      runs: 0,
    };

    const wrapper = mount(PlayerCard, {
      props: { player: zeroStatsPlayer },
    });

    expect(wrapper.find('.player-name').text()).toBe('Rookie Player');
    expect(wrapper.text()).toContain('0.000'); // batting average
  });
});
