interface RoundedTextProps {
  label: string;
  className?: string;
}

const RoundedText = ({ label, className = '' }: RoundedTextProps) => {
  return (
    <div className='w-full flex justify-center items-center rotate-circle'>
      <svg className={`fill-white uppercase ${className}`} viewBox='0 0 500 500'>
        <defs>
          <path id='textCircle' d='M250,400 a150,150 0 0,1 0,-300a150,150 0 0,1 0,300Z' />
        </defs>
        <text>
          <textPath xlinkHref='#textCircle' textLength='900'>
            {label}
          </textPath>
        </text>
      </svg>
    </div>
  );
};

export default RoundedText;
