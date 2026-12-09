/** Components available in every MDX body without imports (passed through `components`). */
import IdentifierTag from '@/components/ui/IdentifierTag.astro';
import Callout from '@/components/ui/Callout.astro';
import Quote from '@/components/ui/Quote.astro';
import CommandName from './CommandName.astro';
import ContextName from './ContextName.astro';
import EventName from './EventName.astro';
import Source from './Source.astro';
import Takeaway from './Takeaway.astro';
import Term from './Term.astro';

export const contentComponents = {
  Id: IdentifierTag,
  Term,
  Ctx: ContextName,
  Ev: EventName,
  Cmd: CommandName,
  Src: Source,
  Takeaway,
  Callout,
  Quote,
};
