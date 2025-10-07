import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render } from '@testing-library/preact';
import { observer } from 'mobx-react';
import { Component } from 'preact';

// Mock external dependencies
vi.mock('./profile', () => ({
  Profile: vi.fn(() => <div data-testid="profile">Profile Component</div>)
}));

vi.mock('./router', () => ({
  Link: vi.fn(({ children, href, active }) => (
    <a href={href} className={active ? 'active' : ''} data-testid="link">
      {children}
    </a>
  )),
  Route: vi.fn(({ children, match, component: Component }) => (
    <div data-testid="route" data-match={match}>
      {Component ? <Component /> : children}
    </div>
  )),
  Router: vi.fn(({ children }) => <div data-testid="router">{children}</div>)
}));

vi.mock('./store', () => ({
  store: {
    loadUsers: vi.fn().mockResolvedValue([]),
    usersOrder: 'name',
    setUsersOrder: vi.fn(),
    getSortedUsers: vi.fn().mockReturnValue([
      {
        id: 1,
        name: { first: 'John', last: 'Doe' },
        picture: { large: 'https://example.com/john.jpg' }
      },
      {
        id: 2,
        name: { first: 'Jane', last: 'Smith' },
        picture: { large: 'https://example.com/jane.jpg' }
      }
    ])
  }
}));

vi.mock('./styles/index.scss', () => ({}));

// Create a test component to verify observer behavior
@observer
class TestObserverComponent extends Component {
  render() {
    return <div data-testid="observer-test">Observer Working</div>;
  }
}

describe('mobx-react integration', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should import observer decorator from mobx-react without errors', () => {
    expect(observer).toBeDefined();
    expect(typeof observer).toBe('function');
  });

  it('should apply observer decorator to class components', () => {
    const ObservedComponent = observer(TestObserverComponent);
    expect(ObservedComponent).toBeDefined();
    
    const { getByTestId } = render(<ObservedComponent />);
    expect(getByTestId('observer-test')).toBeTruthy();
  });

  it('should work with decorator syntax on class components', () => {
    const { getByTestId } = render(<TestObserverComponent />);
    expect(getByTestId('observer-test')).toBeTruthy();
  });

  it('should handle observer with preact Component inheritance', () => {
    @observer
    class PreactObserverComponent extends Component {
      render() {
        return <div data-testid="preact-observer">Preact Observer</div>;
      }
    }

    const { getByTestId } = render(<PreactObserverComponent />);
    expect(getByTestId('preact-observer')).toBeTruthy();
  });

  it('should maintain component lifecycle methods with observer', () => {
    const mockComponentDidMount = vi.fn();

    @observer
    class LifecycleComponent extends Component {
      componentDidMount() {
        mockComponentDidMount();
      }

      render() {
        return <div data-testid="lifecycle">Lifecycle Test</div>;
      }
    }

    const { getByTestId } = render(<LifecycleComponent />);
    expect(getByTestId('lifecycle')).toBeTruthy();
    expect(mockComponentDidMount).toHaveBeenCalledOnce();
  });

  it('should handle observer with complex render logic', () => {
    @observer
    class ComplexComponent extends Component {
      render() {
        const items = [1, 2, 3];
        return (
          <div data-testid="complex">
            {items.map(item => (
              <span key={item} data-testid={`item-${item}`}>{item}</span>
            ))}
          </div>
        );
      }
    }

    const { getByTestId } = render(<ComplexComponent />);
    expect(getByTestId('complex')).toBeTruthy();
    expect(getByTestId('item-1')).toBeTruthy();
    expect(getByTestId('item-2')).toBeTruthy();
    expect(getByTestId('item-3')).toBeTruthy();
  });

  it('should handle observer with event handlers', () => {
    const mockHandler = vi.fn();

    @observer
    class EventComponent extends Component {
      handleClick = () => {
        mockHandler();
      };

      render() {
        return (
          <button 
            data-testid="event-button" 
            onClick={this.handleClick}
          >
            Click me
          </button>
        );
      }
    }

    const { getByTestId } = render(<EventComponent />);
    const button = getByTestId('event-button');
    button.click();
    expect(mockHandler).toHaveBeenCalledOnce();
  });

  it('should work with observer and component state', () => {
    @observer
    class StatefulComponent extends Component {
      state = { count: 0 };

      increment = () => {
        this.setState({ count: this.state.count + 1 });
      };

      render() {
        return (
          <div data-testid="stateful">
            <span data-testid="count">{this.state.count}</span>
            <button data-testid="increment" onClick={this.increment}>
              Increment
            </button>
          </div>
        );
      }
    }

    const { getByTestId } = render(<StatefulComponent />);
    expect(getByTestId('count').textContent).toBe('0');
    
    getByTestId('increment').click();
    expect(getByTestId('count').textContent).toBe('1');
  });

  it('should handle observer with error boundaries gracefully', () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    @observer
    class ErrorComponent extends Component {
      render() {
        throw new Error('Test error');
      }
    }

    expect(() => {
      render(<ErrorComponent />);
    }).toThrow('Test error');

    consoleSpy.mockRestore();
  });
});