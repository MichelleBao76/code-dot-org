import * as React from 'react';

import guide from '@/oceans/models/guide';
import soundLibrary from '@/oceans/models/soundLibrary';

/** Props accepted by the lab's shared <Button>. */
interface ButtonProps
  extends Pick<
    React.ButtonHTMLAttributes<HTMLButtonElement>,
    | 'className'
    | 'style'
    | 'id'
    | 'children'
    | 'disabled'
    | 'aria-label'
    | 'aria-describedby'
    | 'aria-pressed'
  > {
  onClick?: (event: React.MouseEvent<HTMLButtonElement>) => boolean | void;
  sound?: string;
  dismissGuide?: boolean;
  /**
   * Kept for callers written before every disabled button kept its focus;
   * it no longer changes anything.
   */
  preserveFocusWhenDisabled?: boolean;
}

/**
 * Shared button used across scenes.  Dismisses any active guide and plays
 * the configured sound (`sound` prop, default `'other'`) unless the click
 * handler explicitly returns `false`.
 */
class Button extends React.Component<ButtonProps> {
  onClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    if (this.props.disabled) {
      event.preventDefault();
      return;
    }
    if (this.props.dismissGuide !== false) {
      // A press closes the current guide even while its text is still
      // typing or being read aloud; otherwise it would block later guides.
      guide.dismissCurrentGuide(true);
    }
    const clickReturnValue = this.props.onClick && this.props.onClick(event);

    if (clickReturnValue !== false) {
      const sound = this.props.sound || 'other';
      soundLibrary.playSound(sound);
    }
  };

  render() {
    const className = this.props.className
      ? `ocean-button ${this.props.className}`
      : 'ocean-button';
    return (
      <button
        type="button"
        id={this.props.id}
        className={className}
        style={this.props.style}
        // aria-disabled rather than `disabled`: a natively disabled button
        // drops keyboard focus, so a keyboard user would have to tab back
        // after every answer.
        aria-disabled={this.props.disabled || undefined}
        onClick={this.onClick}
        aria-label={this.props['aria-label']}
        aria-describedby={this.props['aria-describedby']}
        aria-pressed={this.props['aria-pressed']}
      >
        {this.props.children}
      </button>
    );
  }
}

export default Button;
