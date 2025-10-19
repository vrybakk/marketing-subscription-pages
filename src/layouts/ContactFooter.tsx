import { TextSm } from '../components/Typography';

const ContactFooter = () => {
  return (
    <div className='mt-5 w-fit text-right ml-auto'>
      <TextSm className='text-white'>Need help or have questions?</TextSm>
      <a href='mailto:vamos@nerd-stud.io' className='group inline-block transition-colors duration-300'>
        <TextSm className='text-white group-hover:text-[var(--color-primary)] flex items-center justify-end space-x-1'>
          <span>📩</span>
          <span className='underline'>vamos@nerd-stud.io</span>
        </TextSm>
      </a>
    </div>
  );
};

export default ContactFooter;
